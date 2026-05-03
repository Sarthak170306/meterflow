const UsageLog = require("../models/UsageLog");
const ApiKey = require("../models/ApiKey");
const Api = require("../models/Api");
const mongoose = require("mongoose");

exports.getDetailedLogs = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);
        
        // Get all APIs for this user
        const apis = await Api.find({ userId });
        const apiIds = apis.map(a => a._id);
        
        // Get all keys for those APIs
        const apiKeys = await ApiKey.find({ apiId: { $in: apiIds } });
        const keyStrings = apiKeys.map(k => k.maskedKey); // FIX: Use maskedKey, not key
        
        // Pagination
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const skip = (page - 1) * limit;

        // Filtering
        const query = { apiKey: { $in: keyStrings } };
        if (req.query.status) query.status = parseInt(req.query.status);
        if (req.query.method) query.method = req.query.method;
        if (req.query.endpoint) query.endpoint = new RegExp(req.query.endpoint, 'i'); // Search by endpoint

        const logs = await UsageLog.find(query)
            .sort({ timestamp: -1 })
            .skip(skip)
            .limit(limit);

        const total = await UsageLog.countDocuments(query);

        res.status(200).json({
            status: "success",
            results: logs.length,
            total,
            data: logs
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
