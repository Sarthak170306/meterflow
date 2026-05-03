const mongoose = require("mongoose");
const Billing = require("../models/Billing");
const Api = require("../models/Api");
const ApiKey = require("../models/ApiKey");
const UsageLog = require("../models/UsageLog");
const Invoice = require("../models/Invoice");
const { createNotification } = require("./notificationController");

exports.getBillingDetails = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);
        
        // Find all APIs owned by the user
        const apis = await Api.find({ userId });
        const apiIds = apis.map(a => a._id);
        
        // Find all API Keys for these APIs
        const apiKeys = await ApiKey.find({ apiId: { $in: apiIds } });
        const maskedKeys = apiKeys.map(k => k.maskedKey);
        
        // Calculate total usage
        const totalRequests = await UsageLog.countDocuments({ apiKey: { $in: maskedKeys } });
        
        // Let's say pricing is ₹0.5 per 100 requests (or free 1000 requests)
        const freeRequests = 1000;
        let amount = 0;
        
        if (totalRequests > freeRequests) {
            amount = ((totalRequests - freeRequests) / 100) * 0.5;
        }

        let billing = await Billing.findOne({ userId });
        if (!billing) {
            billing = new Billing({ userId, totalRequests, amount });
        } else {
            billing.totalRequests = totalRequests;
            billing.amount = amount;
        }
        await billing.save();

        res.status(200).json({ status: "success", data: billing });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

exports.getInvoices = async (req, res) => {
    try {
        const userId = req.user._id;
        const invoices = await Invoice.find({ userId }).sort({ date: -1 });
        res.status(200).json({ status: "success", data: invoices });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

exports.getDashboardStats = async (req, res) => {
    try {
        const userId = req.user._id;
        
        const apis = await Api.find({ userId });
        const apiIds = apis.map(a => a._id);
        
        const apiKeys = await ApiKey.find({ apiId: { $in: apiIds } });
        const maskedKeys = apiKeys.map(k => k.maskedKey);
        
        const totalRequests = await UsageLog.countDocuments({ apiKey: { $in: maskedKeys } });
        const errorRequests = await UsageLog.countDocuments({ apiKey: { $in: maskedKeys }, status: { $gte: 400 } });
        
        // Aggregate usage over time
        const usageData = await UsageLog.aggregate([
            { $match: { apiKey: { $in: maskedKeys } } },
            { 
                $group: { 
                    _id: { $dateToString: { format: "%Y-%m-%d", date: "$timestamp" } },
                    count: { $sum: 1 }
                } 
            },
            { $sort: { _id: 1 } }
        ]);
        
        res.status(200).json({ 
            status: "success", 
            data: {
                totalRequests,
                errorRequests,
                activeApis: apis.length,
                activeKeys: apiKeys.filter(k => k.status === 'Active').length,
                usageGraph: usageData
            }
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

exports.payInvoice = async (req, res) => {
    try {
        const userId = new mongoose.Types.ObjectId(req.user.id);
        let billing = await Billing.findOne({ userId });
        
        if (!billing) return res.status(404).json({ message: "No billing record found" });
        
        // Mock payment processing delay
        await new Promise(resolve => setTimeout(resolve, 2000));
        
        const amountPaid = billing.amount;
        const totalReqs = billing.totalRequests;
        
        // Record the invoice
        const currentMonth = new Date().toLocaleString('default', { month: 'long', year: 'numeric' });
        const invoice = new Invoice({
            userId,
            month: currentMonth,
            usage: `${(totalReqs / 1000).toFixed(1)}k req`,
            amount: amountPaid,
            status: "Paid"
        });
        await invoice.save();

        billing.amount = 0; // Reset amount after payment
        billing.totalRequests = 0; // Reset requests for next period
        billing.status = "Paid";
        await billing.save();
        
        await createNotification(
            req.user._id,
            "Payment Successful",
            `Your payment of ₹${amountPaid.toFixed(2)} was processed successfully. Thank you!`,
            "success",
            "Billing"
        );

        res.status(200).json({ status: "success", message: "Payment successful!", data: { billing, invoice } });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};
