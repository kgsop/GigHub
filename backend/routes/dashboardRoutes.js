const express = require("express");
const router = express.Router();

const {
    getClientDashboard,
    getFreelancerDashboard,
    getAdminDashboard
} = require("../controllers/dashboardController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Client analytics dashboard
router.get(
    "/client",
    protect,
    authorize("client"),
    getClientDashboard
);

// Freelancer analytics dashboard
router.get(
    "/freelancer",
    protect,
    authorize("freelancer"),
    getFreelancerDashboard
);

// Admin analytics dashboard
router.get(
    "/admin",
    protect,
    authorize("admin"),
    getAdminDashboard
);

module.exports = router;
