const mongoose = require("mongoose");

const apiKeySchema = new mongoose.Schema({
    apiId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Api",
        required: true
    },
    key: {
        type: String,
        required: true,
        unique: true
    },
    maskedKey: {
        type: String,
        required: true
    },
    status: {
        type: String,
        enum: ["Active", "Revoked"],
        default: "Active"
    }
}, { timestamps: true });

module.exports = mongoose.model("ApiKey", apiKeySchema);
