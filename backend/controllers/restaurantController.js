const Restaurant = require("../models/restaurant");
const Menu = require("../models/menu");
const ErrorHandler = require("../utils/errorHandler");
const catchAsync = require("../middlewares/catchAsyncErrors");
const APIFeatures = require("../utils/apiFeatures");

const normalizeTag = (value) =>
  value
    ?.toString()
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-");

const uniq = (items) => [...new Set(items.filter(Boolean))];

const textIncludes = (text, words) =>
  words.some((word) => text.includes(word));

const buildRestaurantSummary = (restaurant, menuDoc) => {
  const categories = menuDoc?.menu?.map((section) => section.category).filter(Boolean) || [];
  const foodItems =
    menuDoc?.menu?.flatMap((section) =>
      (section.items || []).map((item) => ({
        ...item,
        category: section.category,
      }))
    ) || [];

  const restaurantComments = (restaurant.reviews || [])
    .map((review) => review.Comment || review.comment)
    .filter(Boolean);
  const foodComments = foodItems.flatMap((item) =>
    (item.reviews || []).map((review) => review.Comment || review.comment).filter(Boolean)
  );
  const comments = [...restaurantComments, ...foodComments];
  const commentText = comments.join(" ").toLowerCase();
  const menuText = foodItems
    .map((item) => `${item.name || ""} ${item.description || ""} ${(item.aiTags || []).join(" ")}`)
    .join(" ")
    .toLowerCase();

  const topItems = foodItems
    .slice()
    .sort((a, b) => (b.ratings || 0) - (a.ratings || 0) || (b.numOfReviews || 0) - (a.numOfReviews || 0))
    .slice(0, 3)
    .map((item) => item.name)
    .filter(Boolean);

  const positives = [];
  if (textIncludes(commentText, ["fresh", "flavour", "flavor", "tasty", "delicious", "amazing"])) {
    positives.push("Fresh, tasty food is highlighted in customer reviews");
  }
  if (textIncludes(commentText, ["presentation", "served", "packing", "packaging"])) {
    positives.push("Customers mention good presentation and serving quality");
  }
  if (textIncludes(commentText, ["price", "value", "worth", "affordable"])) {
    positives.push("Reviews point to good value for the price");
  }
  if (textIncludes(commentText, ["quick", "fast", "delivery", "timely"])) {
    positives.push("Customers appreciate quick service and delivery");
  }

  const menuBullets = [];
  if (topItems.length > 0) {
    menuBullets.push(`Menu favorites include ${topItems.join(", ")}`);
  }
  if (categories.length > 0) {
    menuBullets.push(`Known for ${categories.slice(0, 3).join(", ")} options`);
  }
  if (restaurant.isVeg) {
    menuBullets.push("Good pick for vegetarian food lovers");
  }
  if (menuText.includes("biryani")) {
    menuBullets.push("Biryani-style dishes stand out on the menu");
  } else if (menuText.includes("pizza")) {
    menuBullets.push("Pizza options are a key part of the menu");
  } else if (menuText.includes("burger")) {
    menuBullets.push("Burger choices are prominent on the menu");
  } else if (menuText.includes("dessert") || menuText.includes("sweet")) {
    menuBullets.push("Dessert and sweet options add variety");
  }

  const ratingBullet =
    restaurant.ratings >= 4
      ? `Strong ${restaurant.ratings}/5 rating across ${restaurant.numOfReviews || 0} reviews`
      : restaurant.ratings >= 3
        ? `Mixed but decent ${restaurant.ratings}/5 rating from customers`
        : `Reviews suggest there is room to improve the overall experience`;

  const bullets = uniq([
    ...positives,
    ...menuBullets,
    ratingBullet,
  ]).slice(0, 5);

  const sentiment =
    restaurant.reviewSentiment ||
    (restaurant.ratings >= 4 || textIncludes(commentText, ["amazing", "loved", "best", "recommended"])
      ? "positive"
      : restaurant.ratings >= 3
        ? "mixed"
        : "needs improvement");

  const mentions = uniq([
    ...categories.map(normalizeTag),
    ...topItems.map(normalizeTag),
    ...(foodItems.flatMap((item) => item.aiTags || []).map(normalizeTag)),
    restaurant.isVeg ? "veg" : "non-veg",
    sentiment === "positive" ? "recommended" : "local",
  ]).slice(0, 6);

  return {
    sentiment,
    bullets:
      bullets.length > 0
        ? bullets
        : [
            `Menu has ${foodItems.length} listed dishes`,
            `Located around ${restaurant.address?.split(",")[0] || "this area"}`,
            ratingBullet,
          ],
    mentions,
  };
};

exports.getAllRestaurants = catchAsync(async (req, res, next) => {
  const apiFeatures = new APIFeatures(Restaurant.find(), req.query)
    .search()
    .sort();
  const restaurants = await apiFeatures.query.lean();
  const menus = await Menu.find({
    restaurant: { $in: restaurants.map((restaurant) => restaurant._id) },
  })
    .populate("menu.items")
    .lean();

  const menuByRestaurant = new Map(
    menus.map((menu) => [menu.restaurant?.toString(), menu])
  );

  const restaurantsWithSummary = restaurants.map((restaurant) => ({
    ...restaurant,
    computedReviewSummary: buildRestaurantSummary(
      restaurant,
      menuByRestaurant.get(restaurant._id.toString())
    ),
  }));

  res.status(200).json({
    status: "success",
    count: restaurantsWithSummary.length,
    restaurants: restaurantsWithSummary,
  });
});

exports.createRestaurant = catchAsync(async (req, res, next) => {
  const restaurant = await Restaurant.create(req.body);
  res.status(201).json({
    status: "success",
    data: restaurant,
  });
});

//Get restaurant by id
exports.getRestaurant = catchAsync(async (req, res, next) => {
  const restaurant = await Restaurant.findById(req.params.storeId);

  if (!restaurant)
    return next(new ErrorHandler("No Restaurant found with that ID", 404));

  res.status(200).json({
    status: "success",
    data: restaurant,
  });
});

exports.deleteRestaurant = catchAsync(async (req, res, next) => {
  const restaurant = await Restaurant.findByIdAndDelete(req.params.storeId);

  if (!restaurant)
    return next(new ErrorHandler("No document found with that ID", 404));

  res.status(204).json({
    status: "success",
  });
});
