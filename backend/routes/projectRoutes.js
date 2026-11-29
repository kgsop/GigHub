const express = require("express");
const router = express.Router();

const {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    completeProject
} = require("../controllers/projectController");

const {
    protect,
    authorize
} = require("../middleware/authMiddleware");

// Create project - Client only
router.post("/", protect, authorize("client"), createProject);

// Get all projects - Public
router.get("/", getProjects);

// Get single project - Public
router.get("/:id", getProjectById);

// Update project - Client only
router.put("/:id", protect, authorize("client"), updateProject);

// Delete project - Client only
router.delete("/:id", protect, authorize("client"), deleteProject);

// Complete project - Assigned Freelancer only
router.patch("/:projectId/complete", protect, authorize("freelancer"), completeProject);

module.exports = router;