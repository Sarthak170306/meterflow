const ApiKey = require("../models/ApiKey");
const Api = require("../models/Api");
const crypto = require("crypto");
const mongoose = require("mongoose");
const { createNotification } = require("./notificationController");

exports.createApi = async (req, res) => {
    try {
        const { name, baseUrl, rateLimit, alertThreshold } = req.body;
        
        if (!name || !baseUrl) {
            return res.status(400).json({ status: "fail", message: "Name and Base URL are required" });
        }

        const api = new Api({ 
            userId: req.user._id, 
            name, 
            baseUrl,
            rateLimit: parseInt(rateLimit) || 100,
            alertThreshold: parseInt(alertThreshold) || 80
        });
        
        await api.save();

        await createNotification(
            req.user._id,
            "New Proxy Created",
            `Gateway proxy '${name}' was successfully configured.`,
            "success",
            "API"
        );

        res.status(201).json({ status: "success", data: api });
    } catch (error) {
        console.error("DEBUG: API Create Error ->", error);
        res.status(500).json({ status: "error", message: "Backend Crash: " + error.message });
    }
};

exports.getApis = async (req, res) => {
    try {
        const apis = await Api.find({ userId: req.user._id });
        res.status(200).json({ status: "success", data: apis });
    } catch (error) {
        console.error("DEBUG: Get APIs Error ->", error);
        res.status(500).json({ status: "error", message: error.message });
    }
};

exports.getApiKeys = async (req, res) => {
    try {
        const { apiId } = req.params;
        
        if (!apiId || apiId === 'undefined') {
            return res.status(400).json({ status: "fail", message: "Invalid API ID provided" });
        }

        const keys = await ApiKey.find({ apiId: apiId });
        res.status(200).json({ status: "success", data: keys });
    } catch (error) {
        console.error("DEBUG: Get Keys Error ->", error, "for API ID:", req.params.apiId);
        res.status(500).json({ status: "error", message: "Database lookup failed: " + error.message });
    }
};

exports.generateApiKey = async (req, res) => {
    try {
        const { apiId } = req.params;
        
        // Check if the API ID is valid before proceeding
        if (!apiId || apiId === 'undefined' || !mongoose.Types.ObjectId.isValid(apiId)) {
            return res.status(400).json({ status: "fail", message: "Invalid API ID" });
        }

        const rawKey = "mf_" + crypto.randomBytes(24).toString("hex");
        const key = crypto.createHash("sha256").update(rawKey).digest("hex");
        const maskedKey = `mf_••••${rawKey.slice(-4)}`;

        // Save the new key to the database
        const newKey = await ApiKey.create({ 
            apiId: new mongoose.Types.ObjectId(apiId), 
            key, 
            maskedKey,
            status: "Active"
        });

        const apiConfig = await Api.findById(apiId);
        await createNotification(
            req.user._id,
            "API Key Generated",
            `A new access key was generated for '${apiConfig?.name || 'an API'}'.`,
            "info",
            "Security"
        );

        res.status(201).json({ 
            status: "success", 
            data: { ...newKey.toObject(), key: rawKey }
        });
    } catch (error) {
        console.error("CRITICAL DATABASE ERROR:", error);
        res.status(500).json({ status: "error", message: "Database Error: " + (error.code === 11000 ? "Duplicate Key Index" : error.message) });
    }
};

exports.revokeApiKey = async (req, res) => {
    try {
        const key = await ApiKey.findByIdAndUpdate(req.params.keyId, { status: "Revoked" }, { new: true });
        
        await createNotification(
            req.user._id,
            "API Key Revoked",
            `An API key has been deactivated for your safety.`,
            "warning",
            "Security"
        );

        res.status(200).json({ status: "success", data: key });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

exports.rotateApiKey = async (req, res) => {
    try {
        const { keyId } = req.params;
        if (!keyId || !mongoose.Types.ObjectId.isValid(keyId)) {
            return res.status(400).json({ message: "Invalid Key ID" });
        }

        const oldKey = await ApiKey.findById(new mongoose.Types.ObjectId(keyId));
        if (!oldKey) return res.status(404).json({ message: "Key not found" });

        oldKey.status = "Revoked";
        await oldKey.save();

        const rawKey = "mf_" + crypto.randomBytes(24).toString("hex");
        const key = crypto.createHash("sha256").update(rawKey).digest("hex");
        const maskedKey = `mf_••••${rawKey.slice(-4)}`;

        const newKey = new ApiKey({ 
            apiId: oldKey.apiId, 
            key, 
            maskedKey,
            status: "Active" 
        });
        await newKey.save();

        res.status(201).json({ 
            status: "success", 
            data: { ...newKey.toObject(), key: rawKey }
        });
    } catch (error) {
        console.error("DEBUG: Rotate Error ->", error);
        res.status(500).json({ status: "error", message: error.message });
    }
};
