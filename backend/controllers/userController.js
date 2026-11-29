const User = require("../models/User");
const Review = require("../models/Review");
const {
    escapeRegex,
    parsePagination,
    parseSkillsFilter
} = require("../utils/queryHelpers");

const FREELANCER_SORT_OPTIONS = {
    rating_desc: { averageRating: -1, totalReviews: -1, createdAt: -1 },
    rating_asc: { averageRating: 1, totalReviews: 1, createdAt: -1 },
    newest: { createdAt: -1 },
    oldest: { createdAt: 1 }
};

// @desc Search and filter freelancers by name, skills, and average rating
// @route GET /api/users/freelancers
// @access Public
const searchFreelancers = async (req, res) => {
    try {
        const {
            name,
            skills,
            minRating,
            maxRating,
            sort = "rating_desc"
        } = req.query;

        const pagination = parsePagination(req.query);
        if (pagination.error) {
            return res.status(400).json({ message: pagination.error });
        }

        if (!Object.prototype.hasOwnProperty.call(FREELANCER_SORT_OPTIONS, sort)) {
            return res.status(400).json({
                message: "Invalid sort option. Allowed values: rating_desc, rating_asc, newest, oldest"
            });
        }

        const userMatch = { role: "freelancer" };

        if (name !== undefined) {
            if (typeof name !== "string" || !name.trim()) {
                return res.status(400).json({
                    message: "Query parameter 'name' must be a non-empty string"
                });
            }
            userMatch.name = new RegExp(escapeRegex(name.trim()), "i");
        }

        if (skills !== undefined) {
            const parsedSkills = parseSkillsFilter(skills);
            if (parsedSkills.error) {
                return res.status(400).json({ message: parsedSkills.error });
            }
            userMatch.skills = { $in: parsedSkills.skillRegexes };
        }

        const ratingMatch = {};

        if (minRating !== undefined) {
            const parsedMin = Number(minRating);
            if (minRating === "" || !Number.isFinite(parsedMin) || parsedMin < 0 || parsedMin > 5) {
                return res.status(400).json({
                    message: "Query parameter 'minRating' must be a number between 0 and 5"
                });
            }
            ratingMatch.$gte = parsedMin;
        }

        if (maxRating !== undefined) {
            const parsedMax = Number(maxRating);
            if (maxRating === "" || !Number.isFinite(parsedMax) || parsedMax < 0 || parsedMax > 5) {
                return res.status(400).json({
                    message: "Query parameter 'maxRating' must be a number between 0 and 5"
                });
            }
            ratingMatch.$lte = parsedMax;
        }

        if (
            ratingMatch.$gte !== undefined &&
            ratingMatch.$lte !== undefined &&
            ratingMatch.$gte > ratingMatch.$lte
        ) {
            return res.status(400).json({
                message: "Query parameter 'minRating' cannot be greater than 'maxRating'"
            });
        }

        const { page, limit, skip } = pagination;
        const sortOption = FREELANCER_SORT_OPTIONS[sort];

        const pipeline = [
            { $match: userMatch },
            {
                $lookup: {
                    from: Review.collection.name,
                    localField: "_id",
                    foreignField: "freelancer",
                    as: "reviews"
                }
            },
            {
                $addFields: {
                    totalReviews: { $size: "$reviews" },
                    averageRating: {
                        $cond: [
                            { $gt: [{ $size: "$reviews" }, 0] },
                            { $round: [{ $avg: "$reviews.rating" }, 2] },
                            0
                        ]
                    }
                }
            }
        ];

        if (Object.keys(ratingMatch).length > 0) {
            pipeline.push({
                $match: { averageRating: ratingMatch }
            });
        }

        // Strict public projection — never expose password, email, or internal fields
        pipeline.push(
            {
                $project: {
                    _id: 1,
                    name: 1,
                    role: 1,
                    skills: 1,
                    bio: 1,
                    createdAt: 1,
                    averageRating: 1,
                    totalReviews: 1
                }
            },
            {
                $facet: {
                    metadata: [{ $count: "totalFreelancers" }],
                    freelancers: [
                        { $sort: sortOption },
                        { $skip: skip },
                        { $limit: limit }
                    ]
                }
            }
        );

        const aggregated = await User.aggregate(pipeline);
        const result = aggregated[0] || { metadata: [], freelancers: [] };
        const totalFreelancers =
            result.metadata.length > 0 ? result.metadata[0].totalFreelancers : 0;
        const totalPages =
            totalFreelancers === 0 ? 0 : Math.ceil(totalFreelancers / limit);

        res.status(200).json({
            count: result.freelancers.length,
            totalFreelancers,
            totalPages,
            currentPage: page,
            limit,
            freelancers: result.freelancers
        });

    } catch (error) {
        res.status(500).json({
            message: "Failed to search freelancers",
            error: error.message
        });
    }
};

module.exports = {
    searchFreelancers
};
