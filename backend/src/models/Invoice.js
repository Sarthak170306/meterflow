const mongoose = require("mongoose");

const invoiceSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    month: {
        type: String, // e.g., "April 2026"
        required: true
    },
    usage: {
        type: String, // e.g., "12.4k req"
        required: true
    },
    amount: {
        type: Number,
        required: true
    },
    status: {
        type: String,
        enum: ["Paid"],
        default: "Paid"
    },
    date: {
        type: Date,
        default: Date.now
    }
}, { timestamps: true });

module.exports = mongoose.model("Invoice", invoiceSchema);
