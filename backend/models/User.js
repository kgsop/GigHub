const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true
    },

    email: {
        type: String,
        required: true,
        unique: true,
        lowercase: true,
        trim: true
    },

    password: {
        type: String,
        required: true
    },

    role: {
        type: String,
        enum: ["client", "freelancer", "admin"],
        default: "freelancer"
    },

    skills: {
        type: [String],
        default: []
    },

    bio: {
        type: String,
        default: ""
    },

    createdAt: {
        type: Date,
        default: Date.now
    }
});

userSchema.index({ role: 1, skills: 1 });
userSchema.index({ role: 1, name: 1 });

module.exports = mongoose.model("User", userSchema);