
const Proposal = require("../models/Proposal");
const Project = require("../models/Project");
const { parsePagination } = require("../utils/queryHelpers");

const ALLOWED_PROPOSAL_STATUSES = ["pending", "accepted", "rejected"];

// @desc Submit a proposal
// @route POST /api/proposals/:projectId
// @access Freelancer
const submitProposal = async (req, res) => {
    try {
        const { coverLetter, proposedBudget, estimatedDays } = req.body;
        const { projectId } = req.params;

        if (!coverLetter || !proposedBudget || !estimatedDays) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (proposedBudget <= 0 || estimatedDays <= 0) {
            return res.status(400).json({
                message: "Budget and estimated days must be positive"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.status !== "open") {
            return res.status(400).json({
                message: "This project is no longer open"
            });
        }

        if (project.client.toString() === req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot apply to your own project"
            });
        }

        const existingProposal = await Proposal.findOne({
            project: projectId,
            freelancer: req.user._id
        });

        if (existingProposal) {
            return res.status(400).json({
                message: "You have already submitted a proposal"
            });
        }

        const proposal = await Proposal.create({
            project: projectId,
            freelancer: req.user._id,
            coverLetter,
            proposedBudget,
            estimatedDays
        });

        res.status(201).json({
            message: "Proposal submitted successfully",
            proposal
        });

    } catch (error) {
        if (error.code === 11000) {
            return res.status(400).json({
                message: "You have already submitted a proposal"
            });
        }

        res.status(500).json({
            message: error.message
        });
    }
};


// @desc Get proposals for a project
// @route GET /api/proposals/project/:projectId
// @access Project Owner (Client)
const getProjectProposals = async (req, res) => {
    try {
        const project = await Project.findById(req.params.projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You can only view proposals for your own projects"
            });
        }

        const proposals = await Proposal.find({
            project: req.params.projectId
        }).populate("freelancer", "name email skills bio");

        res.status(200).json({
            count: proposals.length,
            proposals
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


const acceptProposal = async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.proposalId);

        if (!proposal) {
            return res.status(404).json({
                message: "Proposal not found"
            });
        }

        const project = await Project.findById(proposal.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Only project owner can accept
        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot accept proposals for this project"
            });
        }

        if (project.status !== "open") {
            return res.status(400).json({
                message: "Project is not open"
            });
        }

        if (proposal.status !== "pending") {
            return res.status(400).json({
                message: "Proposal is not pending"
            });
        }

        // Assign freelancer to project
        project.assignedFreelancer = proposal.freelancer;
        project.status = "in progress";
        await project.save();

        // Accept selected proposal
        proposal.status = "accepted";
        await proposal.save();

        // Reject all other pending proposals
        await Proposal.updateMany(
            {
                project: project._id,
                _id: { $ne: proposal._id },
                status: "pending"
            },
            {
                $set: { status: "rejected" }
            }
        );

        res.status(200).json({
            message: "Proposal accepted successfully",
            proposal,
            project
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// Reject Proposal
const rejectProposal = async (req, res) => {
    try {
        const proposal = await Proposal.findById(req.params.proposalId);

        if (!proposal) {
            return res.status(404).json({
                message: "Proposal not found"
            });
        }

        const project = await Project.findById(proposal.project);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot reject proposals for this project"
            });
        }

        if (proposal.status !== "pending") {
            return res.status(400).json({
                message: "Only pending proposals can be rejected"
            });
        }

        proposal.status = "rejected";
        await proposal.save();

        res.status(200).json({
            message: "Proposal rejected successfully",
            proposal
        });

    } catch (error) {
        res.status(500).json({
            message: error.message
        });
    }
};


// @desc Get proposals submitted by the currently authenticated freelancer
// @route GET /api/proposals/my
// @access Freelancer
const getMyProposals = async (req, res) => {
    try {
        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ message: pagination.error });
        }

        const filter = { freelancer: req.user._id };

        if (req.query.status !== undefined) {
            if (
                typeof req.query.status !== "string" ||
                !ALLOWED_PROPOSAL_STATUSES.includes(req.query.status)
            ) {
                return res.status(400).json({
                    message: "Invalid status. Allowed values: pending, accepted, rejected"
                });
            }
            filter.status = req.query.status;
        }

        const { page, limit, skip } = pagination;

        const [proposals, totalProposals] = await Promise.all([
            Proposal.find(filter)
                .populate("project", "title budget skills status deadline")
                .sort({ createdAt: -1 })
                .skip(skip)
                .limit(limit),
            Proposal.countDocuments(filter)
        ]);

        const totalPages = totalProposals === 0 ? 0 : Math.ceil(totalProposals / limit);

        res.status(200).json({
            count: proposals.length,
            totalProposals,
            totalPages,
            currentPage: page,
            limit,
            proposals
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch your proposals",
            error: error.message
        });
    }
};


module.exports = {
    submitProposal,
    getMyProposals,
    getProjectProposals,
    acceptProposal,
    rejectProposal
};
