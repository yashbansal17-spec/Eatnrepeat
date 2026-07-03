const Cart = require("../models/cartModel");
const FoodItem = require("../models/foodItem");
const Restaurant = require("../models/restaurant");

// Add Item To Cart
async function addItemToCart(req, res) {
  const { userId, foodItemId, restaurantId, quantity } = req.body;
  const itemQuantity = Number(quantity) || 1;

  console.log("\n========== ADD TO CART ==========");
  console.log("User ID:", userId);
  console.log("Food Item ID:", foodItemId);
  console.log("Restaurant ID:", restaurantId);
  console.log("Quantity:", itemQuantity);

  try {
    const foodItem = await FoodItem.findById(foodItemId);
    if (!foodItem) {
      return res.status(404).json({ message: "Food item not found" });
    }

    const restaurant = await Restaurant.findById(restaurantId);
    if (!restaurant) {
      return res.status(404).json({ message: "Restaurant not found" });
    }

    let cart = await Cart.findOne({ user: userId });

    console.log("\nCart Found:");
    console.log(JSON.stringify(cart, null, 2));

    if (cart) {
      if (cart.restaurant.toString() !== restaurantId) {
        console.log("Different restaurant. Creating new cart...");

        await Cart.deleteOne({ _id: cart._id });

        cart = new Cart({
          user: userId,
          restaurant: restaurantId,
          items: [{ foodItem: foodItemId, quantity: itemQuantity }],
        });
      } else {
        console.log("\nChecking existing items...");

        cart.items.forEach((item, index) => {
          console.log(
            `Item ${index}:`,
            item.foodItem.toString(),
            "| Quantity:",
            item.quantity
          );
        });

        const itemIndex = cart.items.findIndex((item) => {
          console.log(
            "Comparing",
            item.foodItem.toString(),
            "===",
            foodItemId
          );

          return item.foodItem.toString() === foodItemId;
        });

        console.log("Item Index:", itemIndex);

        if (itemIndex > -1) {
          console.log("Item exists. Increasing quantity...");

          cart.items[itemIndex].quantity += itemQuantity;

          console.log(
            "New Quantity:",
            cart.items[itemIndex].quantity
          );
        } else {
          console.log("Item not found. Adding new item...");

          cart.items.push({
            foodItem: foodItemId,
            quantity: itemQuantity,
          });
        }
      }
    } else {
      console.log("No cart found. Creating new cart...");

      cart = new Cart({
        user: userId,
        restaurant: restaurantId,
        items: [{ foodItem: foodItemId, quantity: itemQuantity }],
      });
    }

    console.log("\nSaving cart...");
    await cart.save();

    console.log("Cart saved successfully.");

    const updatedCart = await Cart.findOne({ user: userId })
      .populate({
        path: "items.foodItem",
        select: "name price images stock",
      })
      .populate({
        path: "restaurant",
        select: "name",
      });

    console.log("\nUpdated Cart:");
    console.log(JSON.stringify(updatedCart, null, 2));
    console.log("====================================\n");

    res.status(200).json({
      message: "Cart updated",
      cart: updatedCart,
    });
  } catch (error) {
    console.log("ERROR:", error);
    res.status(500).json({
      message: "Server error",
      error,
    });
  }
}

// Update Cart
async function updateCartItemQuantity(req, res) {
  const { userId, foodItemId, quantity } = req.body;
  const itemQuantity = Number(quantity) || 1;

  try {
    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.foodItem.toString() === foodItemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Food item not found in cart" });
    }

    cart.items[itemIndex].quantity = itemQuantity;

    await cart.save();

    const updatedCart = await Cart.findOne({ user: userId })
      .populate({
        path: "items.foodItem",
        select: "name price images stock",
      })
      .populate({
        path: "restaurant",
        select: "name",
      });

    res.status(200).json({
      message: "Cart item quantity updated",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}

// Delete Cart Item
async function deleteCartItem(req, res) {
  const { userId, foodItemId } = req.body;

  try {
    let cart = await Cart.findOne({ user: userId });

    if (!cart) {
      return res.status(404).json({ message: "Cart not found" });
    }

    const itemIndex = cart.items.findIndex(
      (item) => item.foodItem.toString() === foodItemId
    );

    if (itemIndex === -1) {
      return res.status(404).json({ message: "Food item not found in cart" });
    }

    cart.items.splice(itemIndex, 1);

    if (cart.items.length === 0) {
      await Cart.deleteOne({ _id: cart._id });

      return res.status(200).json({
        message: "Cart deleted",
      });
    }

    await cart.save();

    const updatedCart = await Cart.findOne({ user: userId })
      .populate({
        path: "items.foodItem",
        select: "name price images stock",
      })
      .populate({
        path: "restaurant",
        select: "name",
      });

    res.status(200).json({
      message: "Cart item deleted",
      cart: updatedCart,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}

// Fetch Cart
async function getCartItem(req, res) {
  const userId = req.user._id;

  try {
    const cart = await Cart.findOne({ user: userId })
      .populate({
        path: "items.foodItem",
        select: "name price images stock",
      })
      .populate({
        path: "restaurant",
        select: "name",
      });

    if (!cart) {
      return res.status(404).json({ message: "No cart found" });
    }

    return res.status(200).json({
      status: "success",
      data: cart,
    });
  } catch (error) {
    res.status(500).json({ message: "Server error", error });
  }
}

module.exports = {
  addItemToCart,
  updateCartItemQuantity,
  deleteCartItem,
  getCartItem,
};
