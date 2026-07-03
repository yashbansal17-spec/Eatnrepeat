import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { deleteRestaurant } from "../redux/actions/restaurantAction";

const buildReviewSummary = (restaurant) => {
  if (restaurant.computedReviewSummary) {
    return restaurant.computedReviewSummary;
  }

  const comments = (restaurant.reviews || [])
    .map((review) => review.Comment || review.comment)
    .filter(Boolean);

  const sentiment =
    restaurant.reviewSentiment ||
    (restaurant.ratings >= 4 ? "positive" : restaurant.ratings >= 3 ? "mixed" : "needs improvement");

  const summaryBullets =
    restaurant.reviewSummaryBullets?.length > 0
      ? restaurant.reviewSummaryBullets
      : comments.length > 0
        ? comments.slice(0, 4)
        : [
            `${restaurant.name} has customer feedback based on its food and service`,
            restaurant.ratings >= 4
              ? "Customers enjoy the overall food quality"
              : "Customers have shared mixed feedback",
            restaurant.numOfReviews > 20
              ? "Popular restaurant with many reviews"
              : "Worth trying for nearby customers",
            `Located around ${restaurant.address?.split(",")[0] || "this area"}`,
          ];

  const fallbackMentions = [
    restaurant.isVeg ? "veg" : "food",
    restaurant.name?.split(" ")[0]?.toLowerCase(),
    restaurant.ratings >= 4 ? "recommended" : "local",
    restaurant.address?.split(",")[0]?.trim().toLowerCase().replace(/\s+/g, "-"),
  ].filter(Boolean);

  return {
    sentiment,
    bullets: summaryBullets.slice(0, 5),
    mentions:
      restaurant.reviewTopMentions?.length > 0
        ? restaurant.reviewTopMentions
        : [...new Set(fallbackMentions)].slice(0, 5),
  };
};

const Restaurant = ({ restaurant }) => {
  const dispatch = useDispatch();
  const [showAI, setShowAI] = useState(false);
  const reviewSummary = buildReviewSummary(restaurant);

  const { isAuthenticated, user } = useSelector((state) => state.user || {});

  const handleDelete = () => {
    if (!window.confirm("Delete this restaurant?")) return;

    dispatch(deleteRestaurant(restaurant._id)).catch(() => {
      alert("Unable to delete");
    });
  };

  return (
    <div className="col-12 my-3">
      <div className="card restaurant-card p-3">
        <Link to={`/eats/stores/${restaurant._id}/menus`}>
          <img
            className="restaurant-image"
            src={restaurant.images?.[0]?.url || "/images/placeholder.png"}
            alt={restaurant.name}
          />
        </Link>

        <div className="restaurant-info">
          <h4>{restaurant.name}</h4>

          <p className="rest_address">{restaurant.address}</p>

          <div className="ratings">
            <div className="rating-outer">
              <div
                className="rating-inner"
                style={{
                  width: `${((restaurant.ratings || 0) / 5) * 100}%`,
                }}
              ></div>
            </div>

            <span> ({restaurant.numOfReviews || 0} Reviews)</span>
          </div>

          <button className="ai-btn" onClick={() => setShowAI(!showAI)}>
            {showAI ? "- Hide Summary" : "View Review Summary"}
          </button>
        </div>

        {showAI && (
          <div className="ai-insights-box">
            <div className="ai-status">
              Review Summary: <span className="summary-face">:)</span>{" "}
              <strong>{reviewSummary.sentiment}</strong>
            </div>

            <ul className="review-summary-list">
              {reviewSummary.bullets.map((point, index) => (
                <li key={index}>{point}</li>
              ))}
            </ul>

            <div className="mentions">
              {reviewSummary.mentions.map((item, index) => (
                <span key={index} className="mention-tag">
                  #{item}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {isAuthenticated && user && user.role === "admin" && (
        <button className="btn btn-danger btn-sm mt-2" onClick={handleDelete}>
          Delete
        </button>
      )}
    </div>
  );
};

export default Restaurant;
