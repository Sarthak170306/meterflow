const mongoose = require("mongoose");

const billingSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    totalRequests: {
        type: Number,
        default: 0
    },
    amount: {
        type: Number,
        default: 0
    },
    status: {
        type: String,
        enum: ["Pending", "Paid", "Failed"],
        default: "Pending"
    }
}, { timestamps: true });

module.exports = mongoose.model("Billing", billingSchema);
