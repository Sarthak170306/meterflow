const mongoose = require("mongoose");

const usageLogSchema = new mongoose.Schema({
    apiKey: {
        type: String,
        required: true,
        index: true
    },
    endpoint: {
        type: String,
        required: true
    },
    method: {
        type: String,
        default: "GET"
    },
    query: Object,
    timestamp: {
        type: Date,
        default: Date.now
    },
    status: {
        type: Number,
        required: true
    },
    latency: {
        type: Number // in milliseconds
    }
});

module.exports = mongoose.model("UsageLog", usageLogSchema);
