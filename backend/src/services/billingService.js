const UsageLog = require("../models/UsageLog");

const COST_PER_REQUEST = 0.05;

const calculateBillingForUser = async (userId) => {
    // Calculate usage for the current month
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);

    const totalRequests = await UsageLog.countDocuments({
        user: userId,
        date: { $gte: startOfMonth, $lt: endOfMonth },
    });

    // Calculate daily requests for chart (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const dailyUsage = await UsageLog.aggregate([
        {
            $match: {
                user: userId,
                date: { $gte: sevenDaysAgo },
            },
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: "%Y-%m-%d", date: "$date" },
                },
                count: { $sum: 1 },
            },
        },
        { $sort: { _id: 1 } },
    ]);

    const totalCost = totalRequests * COST_PER_REQUEST;

    return {
        totalRequests,
        totalCost: parseFloat(totalCost.toFixed(2)),
        currency: "INR",
        dailyUsage: dailyUsage.map((item) => ({
            date: item._id,
            requests: item.count,
        })),
        rateLimitLimit: 100, // free plan max
    };
};

module.exports = {
    calculateBillingForUser,
};
