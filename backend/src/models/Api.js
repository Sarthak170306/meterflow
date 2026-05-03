const mongoose = require("mongoose");

const apiSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    name: {
        type: String,
        required: true,
        trim: true
    },
    baseUrl: {
        type: String,
        required: true,
        trim: true
    },
    rateLimit: {
        type: Number,
        default: 100 // requests per minute
    },
    alertThreshold: {
        type: Number,
        default: 80 // percentage
    },
    status: {
        type: String,
        enum: ['Healthy', 'Down', 'Unknown'],
        default: 'Unknown'
    },
    lastChecked: Date
}, { timestamps: true });

module.exports = mongoose.model("Api", apiSchema);
