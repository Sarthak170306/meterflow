const express = require("express");
const router = express.Router();
const {
    registerUser,
    loginUser,
    getUserProfile,
    forgotPassword,
    resetPassword
} = require("../controllers/authController");
const { protect } = require("../middleware/authMiddleware");

console.log("Auth routes loaded");

router.get("/test", (req, res) => {
    res.json({ status: "success", message: "Auth route working 🚀" });
});

router.post("/signup", registerUser);
router.post("/login", loginUser);
router.get("/profile", protect, getUserProfile);

// Password Reset Routes
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);

module.exports = router;
