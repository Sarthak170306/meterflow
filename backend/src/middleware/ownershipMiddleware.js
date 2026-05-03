const mongoose = require("mongoose");
const Api = require("../models/Api");

/**
 * Middleware to verify that the resource being accessed belongs to the authenticated user.
 * 
 * SaaS READY: Ensures strict multi-tenant isolation at the route level.
 */
const checkOwnership = async (req, res, next) => {
    try {
        const { apiId } = req.params;
        
        // Handle common frontend issues (null/undefined strings)
        if (!apiId || apiId === 'undefined') {
            return res.status(400).json({
                status: "fail",
                message: "API ID is required but was missing or undefined"
            });
        }

        // Validate ObjectId format to prevent Mongoose casting errors
        if (!mongoose.Types.ObjectId.isValid(apiId)) {
            return res.status(400).json({
                status: "fail",
                message: "Invalid API ID format"
            });
        }

        const api = await Api.findById(apiId);

        if (!api) {
            return res.status(404).json({
                status: "fail",
                message: "API configuration not found"
            });
        }

        // Verify ownership
        if (api.userId.toString() !== req.user._id.toString()) {
            return res.status(403).json({
                status: "fail",
                message: "Unauthorized: You do not own this API resource"
            });
        }

        // Attach API to request for use in controllers (optimization)
        req.apiResource = api;
        next();
    } catch (error) {
        console.error("Ownership Middleware Error:", error);
        res.status(500).json({
            status: "error",
            message: "Internal Server Error during ownership verification"
        });
    }
};

module.exports = { checkOwnership };
