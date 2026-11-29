const express = require("express");
const router = express.Router();

const {
    createReview,
    getFreelancerReviews,
    getFreelancerRating
} = require("../controllers/reviewController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Client submits a review for a completed project
router.post(
    "/:projectId",
    protect,
    authorize("client"),
    createReview
);

// View all reviews for a freelancer
router.get(
    "/freelancer/:freelancerId",
    getFreelancerReviews
);

// Get average rating and total review count for a freelancer
router.get(
    "/freelancer/:freelancerId/rating",
    getFreelancerRating
);

module.exports = router;
