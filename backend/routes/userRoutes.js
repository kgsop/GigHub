
const express = require("express");
const router = express.Router();

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

const { searchFreelancers } = require("../controllers/userController");

// Search & filter freelancers - Public
router.get("/freelancers", searchFreelancers);


// Profile - Any logged-in user
router.get("/profile", protect, (req, res) => {
    res.status(200).json({
        message: "Profile accessed successfully",
        user: req.user
    });
});


// Client Dashboard
router.get(
    "/client-dashboard",
    protect,
    authorize("client"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Client Dashboard"
        });
    }
);


// Freelancer Dashboard
router.get(
    "/freelancer-dashboard",
    protect,
    authorize("freelancer"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Freelancer Dashboard"
        });
    }
);


// Admin Dashboard
router.get(
    "/admin-dashboard",
    protect,
    authorize("admin"),
    (req, res) => {
        res.status(200).json({
            message: "Welcome to Admin Dashboard"
        });
    }
);


module.exports = router;

