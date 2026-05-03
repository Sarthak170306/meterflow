const ApiKey = require("../models/ApiKey");
const Api = require("../models/Api");
const UsageLog = require("../models/UsageLog");
const axios = require("axios");
const crypto = require("crypto");

const redisService = require("../services/redisService");

exports.handleGatewayRequest = async (req, res) => {
    const startTime = Date.now();
    const apiKeyStr = req.headers["x-api-key"] || req.query.api_key;
    const endpoint = req.params[0] || ""; 

    if (!apiKeyStr) {
        return res.status(401).json({ message: "API key is missing" });
    }

    try {
        // Hash the API key for security
        const key = crypto.createHash("sha256").update(apiKeyStr).digest("hex");

        // Validate API Key and get Associated API details
        const apiKeyDoc = await ApiKey.findOne({ key }).populate("apiId");
        if (!apiKeyDoc || apiKeyDoc.status !== "Active") {
            return res.status(401).json({ message: "Invalid or revoked API key" });
        }

        const api = apiKeyDoc.apiId;
        
        // Make sure the API still exists
        if (!api) {
            return res.status(404).json({ 
                message: "The API associated with this key has been deleted or is missing." 
            });
        }
        
        // Stop if the target service is marked as down
        // If the health checker has marked this API as down, don't even try to proxy.
        if (api.status === 'Down') {
            return res.status(503).json({ 
                message: "Target service is currently unavailable (Circuit Breaker active)",
                status: "error"
            });
        }

        // Limit how many requests can be made per minute
        const RATE_LIMIT_WINDOW_S = 60; 
        const maxRequests = api.rateLimit || 100;
        const currentWindow = Math.floor(Date.now() / 60000);
        const rateLimitKey = `rl:${key}:${currentWindow}`;
        
        const currentUsage = await redisService.increment(rateLimitKey, RATE_LIMIT_WINDOW_S);
        
        if (currentUsage > maxRequests) {
            return res.status(429).json({ 
                message: `Rate limit exceeded. Max ${maxRequests} req/min.`,
                limit: maxRequests,
                current: currentUsage
            });
        }

        // Send the request to the target API
        let targetHost;
        try {
            targetHost = new URL(api.baseUrl).host;
        } catch (e) {
            targetHost = api.baseUrl.split('/')[0]; // Fallback for invalid URL objects
        }

        const targetUrl = `${api.baseUrl.replace(/\/$/, "")}/${endpoint.replace(/^\//, "")}`;

        const axiosConfig = {
            method: req.method,
            url: targetUrl,
            headers: {
                ...req.headers,
                host: targetHost,
                "x-api-key": undefined 
            },
            params: req.query,
            data: req.method !== "GET" && req.method !== "HEAD" ? req.body : undefined,
            timeout: 10000, // 10s timeout to prevent hanging
            validateStatus: () => true 
        };

        const response = await axios(axiosConfig);
        const latency = Date.now() - startTime;

        // Log the details of this request
        UsageLog.create({
            apiKey: apiKeyDoc.maskedKey, // Store masked key in logs for privacy
            endpoint: `/${endpoint}`,
            method: req.method,
            query: req.query,
            status: response.status,
            latency
        }).catch(err => console.error("Failed to log usage:", err));

        res.status(response.status).json(response.data);

    } catch (error) {
        const latency = Date.now() - startTime;
        
        // Find the masked key again for consistent logging even on failure
        const apiKeyDoc = await ApiKey.findOne({ 
            key: crypto.createHash("sha256").update(apiKeyStr).digest("hex") 
        });

        UsageLog.create({
            apiKey: apiKeyDoc ? apiKeyDoc.maskedKey : "Unknown/Invalid",
            endpoint: `/${req.params[0] || ""}`,
            method: req.method,
            status: error.response ? error.response.status : 500,
            latency
        }).catch(err => console.error("Failed to log usage:", err));

        res.status(500).json({ message: "Gateway proxy error", error: error.message });
    }
};
