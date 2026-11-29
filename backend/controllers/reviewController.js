const mongoose = require("mongoose");
const Review = require("../models/Review");
const Project = require("../models/Project");
const User = require("../models/User");

/**
 * Validate a freelancer ID and verify the corresponding user exists with role "freelancer".
 */
const validateFreelancer = async (freelancerId) => {
    if (!mongoose.Types.ObjectId.isValid(freelancerId)) {
        return { errorStatus: 400, errorMessage: "Invalid freelancer ID" };
    }

    const freelancer = await User.findById(freelancerId).select("_id role");
    if (!freelancer || freelancer.role !== "freelancer") {
        return { errorStatus: 404, errorMessage: "Freelancer not found" };
    }

    return { freelancer };
};

// @desc Submit a review for a completed project's assigned freelancer
// @route POST /api/reviews/:projectId
// @access Client (Project Owner)
const createReview = async (req, res) => {
    try {
        const { projectId } = req.params;
        const { rating, comment } = req.body;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const numericRating = Number(rating);
        if (
            rating === undefined ||
            rating === null ||
            rating === "" ||
            typeof rating === "boolean" ||
            !Number.isFinite(numericRating) ||
            numericRating < 1 ||
            numericRating > 5
        ) {
            return res.status(400).json({
                message: "Rating must be a number between 1 and 5"
            });
        }

        if (comment !== undefined && typeof comment !== "string") {
            return res.status(400).json({
                message: "Comment must be a string"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You can only review your own projects"
            });
        }

        if (project.status !== "completed") {
            return res.status(400).json({
                message: "Reviews can only be submitted for completed projects"
            });
        }

        if (!project.assignedFreelancer) {
            return res.status(400).json({
                message: "This project has no assigned freelancer to review"
            });
        }

        const existingReview = await Review.findOne({
            project: projectId,
            client: req.user._id
        });

        if (existingReview) {
            return res.status(409).json({
                message: "You have already reviewed this project"
            });
        }

        const review = await Review.create({
            project: project._id,
            client: req.user._id,
            freelancer: project.assignedFreelancer,
            rating: numericRating,
            comment: comment ? comment.trim() : ""
        });

        res.status(201).json({
            message: "Review submitted successfully",
            review
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(409).json({
                message: "You have already reviewed this project"
            });
        }

        res.status(500).json({
            message: "Failed to submit review",
            error: error.message
        });
    }
};

// @desc Fetch all reviews received by a freelancer
// @route GET /api/reviews/freelancer/:freelancerId
// @access Public
const getFreelancerReviews = async (req, res) => {
    try {
        const { freelancerId } = req.params;
        const { errorStatus, errorMessage } = await validateFreelancer(freelancerId);

        if (errorStatus) {
            return res.status(errorStatus).json({
                message: errorMessage
            });
        }

        const reviews = await Review.find({ freelancer: freelancerId })
            .populate("client", "name email")
            .populate("project", "title")
            .sort({ createdAt: -1 });

        res.status(200).json({
            count: reviews.length,
            reviews
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch freelancer reviews",
            error: error.message
        });
    }
};

// @desc Calculate average rating and total review count for a freelancer
// @route GET /api/reviews/freelancer/:freelancerId/rating
// @access Public
const getFreelancerRating = async (req, res) => {
    try {
        const { freelancerId } = req.params;
        const { errorStatus, errorMessage } = await validateFreelancer(freelancerId);

        if (errorStatus) {
            return res.status(errorStatus).json({
                message: errorMessage
            });
        }

        const result = await Review.aggregate([
            {
                $match: {
                    freelancer: new mongoose.Types.ObjectId(freelancerId)
                }
            },
            {
                $group: {
                    _id: "$freelancer",
                    averageRating: { $avg: "$rating" },
                    totalReviews: { $sum: 1 }
                }
            }
        ]);

        const averageRating =
            result.length > 0 ? Number(result[0].averageRating.toFixed(2)) : 0;
        const totalReviews = result.length > 0 ? result[0].totalReviews : 0;

        res.status(200).json({
            freelancerId,
            averageRating,
            totalReviews
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch freelancer rating",
            error: error.message
        });
    }
};

module.exports = {
    createReview,
    getFreelancerReviews,
    getFreelancerRating
};
