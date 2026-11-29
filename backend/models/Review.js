const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema({
    project: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Project",
        required: true
    },

    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    freelancer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    rating: {
        type: Number,
        required: true,
        min: 1,
        max: 5
    },

    comment: {
        type: String,
        trim: true,
        default: ""
    }
}, {
    timestamps: true
});

// Prevent duplicate reviews for the same project by the same client
reviewSchema.index(
    { project: 1, client: 1 },
    { unique: true }
);

// Speed up freelancer review lookups and rating aggregations
reviewSchema.index({ freelancer: 1, rating: 1 });

module.exports = mongoose.model("Review", reviewSchema);
