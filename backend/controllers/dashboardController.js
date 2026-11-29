const mongoose = require("mongoose");
const User = require("../models/User");
const Project = require("../models/Project");
const Proposal = require("../models/Proposal");
const Review = require("../models/Review");

/**
 * Validate req.user._id and return a Mongoose ObjectId instance, or null if invalid.
 */
const getValidatedUserObjectId = (req) => {
    const userId = req.user && req.user._id;
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        return null;
    }
    return new mongoose.Types.ObjectId(userId);
};

// @desc Get analytics for the authenticated client
// @route GET /api/dashboard/client
// @access Client
const getClientDashboard = async (req, res) => {
    try {
        const clientId = getValidatedUserObjectId(req);
        if (!clientId) {
            return res.status(401).json({
                message: "Not authorized, invalid user ID"
            });
        }

        const projectStats = await Project.aggregate([
            {
                $match: { client: clientId }
            },
            {
                $group: {
                    _id: null,
                    totalProjects: { $sum: 1 },
                    openProjects: {
                        $sum: { $cond: [{ $eq: ["$status", "open"] }, 1, 0] }
                    },
                    inProgressProjects: {
                        $sum: { $cond: [{ $eq: ["$status", "in progress"] }, 1, 0] }
                    },
                    completedProjects: {
                        $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
                    },
                    projectIds: { $push: "$_id" }
                }
            }
        ]);

        const stats = projectStats[0];
        let totalProposalsReceived = 0;

        if (stats && stats.projectIds.length > 0) {
            const proposalStats = await Proposal.aggregate([
                {
                    $match: {
                        project: { $in: stats.projectIds }
                    }
                },
                {
                    $count: "totalProposalsReceived"
                }
            ]);

            totalProposalsReceived =
                proposalStats.length > 0 ? proposalStats[0].totalProposalsReceived : 0;
        }

        res.status(200).json({
            totalProjects: stats ? stats.totalProjects : 0,
            openProjects: stats ? stats.openProjects : 0,
            inProgressProjects: stats ? stats.inProgressProjects : 0,
            completedProjects: stats ? stats.completedProjects : 0,
            totalProposalsReceived
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch client dashboard",
            error: error.message
        });
    }
};

// @desc Get analytics for the authenticated freelancer
// @route GET /api/dashboard/freelancer
// @access Freelancer
const getFreelancerDashboard = async (req, res) => {
    try {
        const freelancerId = getValidatedUserObjectId(req);
        if (!freelancerId) {
            return res.status(401).json({
                message: "Not authorized, invalid user ID"
            });
        }

        const [proposalStats, projectStats, reviewStats] = await Promise.all([
            Proposal.aggregate([
                {
                    $match: { freelancer: freelancerId }
                },
                {
                    $group: {
                        _id: null,
                        totalProposals: { $sum: 1 },
                        pendingProposals: {
                            $sum: { $cond: [{ $eq: ["$status", "pending"] }, 1, 0] }
                        },
                        acceptedProposals: {
                            $sum: { $cond: [{ $eq: ["$status", "accepted"] }, 1, 0] }
                        },
                        rejectedProposals: {
                            $sum: { $cond: [{ $eq: ["$status", "rejected"] }, 1, 0] }
                        }
                    }
                }
            ]),
            Project.aggregate([
                {
                    $match: { assignedFreelancer: freelancerId }
                },
                {
                    $group: {
                        _id: null,
                        activeProjects: {
                            $sum: { $cond: [{ $eq: ["$status", "in progress"] }, 1, 0] }
                        },
                        completedProjects: {
                            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
                        }
                    }
                }
            ]),
            Review.aggregate([
                {
                    $match: { freelancer: freelancerId }
                },
                {
                    $group: {
                        _id: null,
                        averageRating: { $avg: "$rating" },
                        totalReviews: { $sum: 1 }
                    }
                }
            ])
        ]);

        const proposals = proposalStats[0];
        const projects = projectStats[0];
        const reviews = reviewStats[0];

        res.status(200).json({
            totalProposals: proposals ? proposals.totalProposals : 0,
            pendingProposals: proposals ? proposals.pendingProposals : 0,
            acceptedProposals: proposals ? proposals.acceptedProposals : 0,
            rejectedProposals: proposals ? proposals.rejectedProposals : 0,
            activeProjects: projects ? projects.activeProjects : 0,
            completedProjects: projects ? projects.completedProjects : 0,
            averageRating: reviews ? Number(reviews.averageRating.toFixed(2)) : 0,
            totalReviews: reviews ? reviews.totalReviews : 0
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch freelancer dashboard",
            error: error.message
        });
    }
};

// @desc Get platform-wide analytics for admin
// @route GET /api/dashboard/admin
// @access Admin
const getAdminDashboard = async (req, res) => {
    try {
        const adminId = getValidatedUserObjectId(req);
        if (!adminId) {
            return res.status(401).json({
                message: "Not authorized, invalid user ID"
            });
        }

        const [userStats, projectStats, proposalStats, reviewStats] = await Promise.all([
            User.aggregate([
                {
                    $group: {
                        _id: null,
                        totalUsers: { $sum: 1 },
                        totalClients: {
                            $sum: { $cond: [{ $eq: ["$role", "client"] }, 1, 0] }
                        },
                        totalFreelancers: {
                            $sum: { $cond: [{ $eq: ["$role", "freelancer"] }, 1, 0] }
                        }
                    }
                }
            ]),
            Project.aggregate([
                {
                    $group: {
                        _id: null,
                        totalProjects: { $sum: 1 },
                        totalCompletedProjects: {
                            $sum: { $cond: [{ $eq: ["$status", "completed"] }, 1, 0] }
                        }
                    }
                }
            ]),
            Proposal.aggregate([
                {
                    $count: "totalProposals"
                }
            ]),
            Review.aggregate([
                {
                    $count: "totalReviews"
                }
            ])
        ]);

        const users = userStats[0];
        const projects = projectStats[0];

        res.status(200).json({
            totalUsers: users ? users.totalUsers : 0,
            totalClients: users ? users.totalClients : 0,
            totalFreelancers: users ? users.totalFreelancers : 0,
            totalProjects: projects ? projects.totalProjects : 0,
            totalProposals: proposalStats.length > 0 ? proposalStats[0].totalProposals : 0,
            totalCompletedProjects: projects ? projects.totalCompletedProjects : 0,
            totalReviews: reviewStats.length > 0 ? reviewStats[0].totalReviews : 0
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch admin dashboard",
            error: error.message
        });
    }
};

module.exports = {
    getClientDashboard,
    getFreelancerDashboard,
    getAdminDashboard
};
