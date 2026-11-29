
const mongoose = require("mongoose");
const Project = require("../models/Project");
const {
    escapeRegex,
    parsePagination,
    parseSkillsFilter
} = require("../utils/queryHelpers");

const ALLOWED_PROJECT_STATUSES = ["open", "in progress", "completed"];

const PROJECT_SORT_OPTIONS = {
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 },
    budget_asc: { budget: 1, createdAt: -1 },
    budget_desc: { budget: -1, createdAt: -1 }
};

// CREATE PROJECT
const createProject = async (req, res) => {
    try {
        const { title, description, budget, skills, deadline } = req.body;

        // Validate required fields
        if (!title || !description || !budget || !skills || !deadline) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        if (Number(budget) <= 0 || !Number.isFinite(Number(budget))) {
            return res.status(400).json({
                message: "Budget must be a positive number"
            });
        }

        if (!Array.isArray(skills) || skills.length === 0) {
            return res.status(400).json({
                message: "At least one skill is required"
            });
        }

        if (new Date(deadline) <= new Date()) {
            return res.status(400).json({
                message: "Deadline must be a future date"
            });
        }

        const project = await Project.create({
            title,
            description,
            budget,
            skills,
            deadline,
            client: req.user._id
        });

        res.status(201).json({
            message: "Project created successfully",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Project creation failed",
            error: error.message
        });
    }
};


// GET ALL PROJECTS (with search, filtering, sorting & pagination)
const getProjects = async (req, res) => {
    try {
        const {
            search,
            minBudget,
            maxBudget,
            skills,
            status,
            sort = "newest"
        } = req.query;

        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ message: pagination.error });
        }

        if (!Object.prototype.hasOwnProperty.call(PROJECT_SORT_OPTIONS, sort)) {
            return res.status(400).json({
                message: "Invalid sort option. Allowed values: newest, oldest, budget_asc, budget_desc"
            });
        }

        const filter = {};

        if (search !== undefined) {
            if (typeof search !== "string" || !search.trim()) {
                return res.status(400).json({
                    message: "Query parameter 'search' must be a non-empty string"
                });
            }
            const searchRegex = new RegExp(escapeRegex(search.trim()), "i");
            filter.$or = [
                { title: { $regex: searchRegex } },
                { description: { $regex: searchRegex } }
            ];
        }

        if (minBudget !== undefined || maxBudget !== undefined) {
            filter.budget = {};

            if (minBudget !== undefined) {
                const parsedMin = Number(minBudget);
                if (minBudget === "" || !Number.isFinite(parsedMin) || parsedMin < 0) {
                    return res.status(400).json({
                        message: "Query parameter 'minBudget' must be a non-negative number"
                    });
                }
                filter.budget.$gte = parsedMin;
            }

            if (maxBudget !== undefined) {
                const parsedMax = Number(maxBudget);
                if (maxBudget === "" || !Number.isFinite(parsedMax) || parsedMax < 0) {
                    return res.status(400).json({
                        message: "Query parameter 'maxBudget' must be a non-negative number"
                    });
                }
                filter.budget.$lte = parsedMax;
            }

            if (
                filter.budget.$gte !== undefined &&
                filter.budget.$lte !== undefined &&
                filter.budget.$gte > filter.budget.$lte
            ) {
                return res.status(400).json({
                    message: "Query parameter 'minBudget' cannot be greater than 'maxBudget'"
                });
            }
        }

        if (skills !== undefined) {
            const parsedSkills = parseSkillsFilter(skills);
            if (parsedSkills.error) {
                return res.status(400).json({ message: parsedSkills.error });
            }
            filter.skills = { $in: parsedSkills.skillRegexes };
        }

        if (status !== undefined) {
            if (typeof status !== "string" || !ALLOWED_PROJECT_STATUSES.includes(status)) {
                return res.status(400).json({
                    message: "Invalid status. Allowed values: open, in progress, completed"
                });
            }
            filter.status = status;
        }

        const { page, limit, skip } = pagination;
        const sortOption = PROJECT_SORT_OPTIONS[sort];

        const [projects, totalProjects] = await Promise.all([
            Project.find(filter)
                .populate("client", "name email")
                .sort(sortOption)
                .skip(skip)
                .limit(limit),
            Project.countDocuments(filter)
        ]);

        const totalPages = totalProjects === 0 ? 0 : Math.ceil(totalProjects / limit);

        res.status(200).json({
            count: projects.length,
            totalProjects,
            totalPages,
            currentPage: page,
            limit,
            projects
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to fetch projects",
            error: error.message
        });
    }
};


// GET SINGLE PROJECT
const getProjectById = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id)
            .populate("client", "name email");

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        res.status(200).json({ project });

    } catch (error) {
        res.status(400).json({
            message: "Invalid project ID"
        });
    }
};


// UPDATE PROJECT
const updateProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Only project owner can update
        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot update this project"
            });
        }

        if (project.status !== "open") {
            return res.status(400).json({
                message: "Only open projects can be updated"
            });
        }

        const allowedFields = [
            "title",
            "description",
            "budget",
            "skills",
            "deadline"
        ];

        for (const field of allowedFields) {
            if (req.body[field] !== undefined) {
                project[field] = req.body[field];
            }
        }

        await project.save();

        res.status(200).json({
            message: "Project updated successfully",
            project
        });

    } catch (error) {
        res.status(400).json({
            message: "Project update failed",
            error: error.message
        });
    }
};


// DELETE PROJECT
const deleteProject = async (req, res) => {
    try {
        const project = await Project.findById(req.params.id);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Only owner can delete
        if (project.client.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                message: "You cannot delete this project"
            });
        }

        if (project.status !== "open") {
            return res.status(400).json({
                message: "Only open projects can be deleted"
            });
        }

        await project.deleteOne();

        res.status(200).json({
            message: "Project deleted successfully"
        });

    } catch (error) {
        res.status(400).json({
            message: "Project deletion failed",
            error: error.message
        });
    }
};


// COMPLETE PROJECT
// @route PATCH /api/projects/:projectId/complete
// @access Assigned Freelancer
const completeProject = async (req, res) => {
    try {
        const { projectId } = req.params;

        if (!mongoose.Types.ObjectId.isValid(projectId)) {
            return res.status(400).json({
                message: "Invalid project ID"
            });
        }

        const project = await Project.findById(projectId);

        if (!project) {
            return res.status(404).json({
                message: "Project not found"
            });
        }

        // Only the assigned freelancer can complete the project
        if (
            !project.assignedFreelancer ||
            project.assignedFreelancer.toString() !== req.user._id.toString()
        ) {
            return res.status(403).json({
                message: "Only the assigned freelancer can complete this project"
            });
        }

        if (project.status === "completed") {
            return res.status(400).json({
                message: "Project is already completed"
            });
        }

        if (project.status !== "in progress") {
            return res.status(400).json({
                message: "Only projects in progress can be completed"
            });
        }

        project.status = "completed";
        await project.save();

        res.status(200).json({
            message: "Project marked as completed",
            project
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to complete project",
            error: error.message
        });
    }
};


module.exports = {
    createProject,
    getProjects,
    getProjectById,
    updateProject,
    deleteProject,
    completeProject
};
