const axios = require("axios");
const Api = require("../models/Api");

const checkHealth = async () => {
    try {
        const apis = await Api.find();
        
        // Parallelize health checks using Promise.all for SaaS scalability
        await Promise.all(apis.map(async (api) => {
            try {
                let url = api.baseUrl;
                if (!url.startsWith('http://') && !url.startsWith('https://')) {
                    url = 'http://' + url;
                }

                // Ping the base URL (short timeout to not hang)
                const response = await axios.get(url, { 
                    timeout: 5000, 
                    validateStatus: () => true,
                    headers: { 'User-Agent': 'MeterFlow-HealthChecker/1.0' }
                });
                
                api.status = response.status < 500 ? 'Healthy' : 'Down';
                api.lastChecked = new Date();
                await api.save();
                
                console.log(`[HealthCheck] ${api.name}: ${api.status}`);
            } catch (error) {
                api.status = 'Down';
                api.lastChecked = new Date();
                await api.save();
                console.log(`[HealthCheck] ${api.name}: Down (Error: ${error.message})`);
            }
        }));
    } catch (error) {
        console.error("Health check service failed:", error.message);
    }
};

// Run health check every 5 minutes
const startHealthCheck = () => {
    console.log("🚀 Health Check Service Started...");
    checkHealth(); // Run immediately on start
    setInterval(checkHealth, 5 * 60 * 1000);
};

module.exports = startHealthCheck;
