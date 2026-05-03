const Notification = require("../models/Notification");

const getNotifications = async (req, res) => {
    try {
        const notifications = await Notification.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20);
        
        res.status(200).json({
            status: "success",
            data: notifications
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

const markAsRead = async (req, res) => {
    try {
        const { id } = req.params;
        await Notification.findByIdAndUpdate(id, { read: true });
        
        res.status(200).json({
            status: "success",
            message: "Notification marked as read"
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

const markAllAsRead = async (req, res) => {
    try {
        await Notification.updateMany({ userId: req.user._id, read: false }, { read: true });
        
        res.status(200).json({
            status: "success",
            message: "All notifications marked as read"
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

// Helper function to create notifications from other controllers
const createNotification = async (userId, title, message, type = "info", category = "System") => {
    try {
        await Notification.create({
            userId,
            title,
            message,
            type,
            category
        });
    } catch (error) {
        console.error("Failed to create notification:", error.message);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead,
    createNotification
};
