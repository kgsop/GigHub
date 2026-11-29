
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema({

    title: {
        type: String,
        required: true,
        trim: true
    },

    description: {
        type: String,
        required: true
    },

    budget: {
        type: Number,
        required: true,
        min: 1
    },

    skills: {
        type: [String],
        required: true
    },

    deadline: {
        type: Date,
        required: true
    },

    client: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    assignedFreelancer: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        default: null
    },

    status: {
        type: String,
        enum: ["open", "in progress", "completed"],
        default: "open"
    }

}, {
    timestamps: true
});

projectSchema.index({ status: 1, budget: 1, createdAt: -1 });
projectSchema.index({ skills: 1 });
projectSchema.index({ client: 1, status: 1 });
projectSchema.index({ assignedFreelancer: 1, status: 1 });

module.exports = mongoose.model("Project", projectSchema);
