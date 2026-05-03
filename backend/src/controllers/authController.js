const jwt = require("jsonwebtoken");
const User = require("../models/User");
const crypto = require("crypto");
const { createNotification } = require("./notificationController");

const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: "30d",
    });
};

const registerUser = async (req, res) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({
                status: "fail",
                message: "Please provide all required fields (name, email, password)",
            });
        }

        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({
                status: "fail",
                message: "User already exists with this email",
            });
        }

        const user = await User.create({
            name,
            email,
            password,
        });

        if (user) {
            // Send a welcome notification to the user
            await createNotification(
                user._id,
                "Welcome to MeterFlow!",
                "Your account has been successfully created. Start by creating your first API proxy.",
                "success",
                "System"
            );

            res.status(201).json({
                status: "success",
                message: "User registered successfully",
                data: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    token: generateToken(user._id),
                },
            });
        } else {
            res.status(400).json({
                status: "fail",
                message: "Invalid user data",
            });
        }
    } catch (error) {
        console.error("Register Error:", error.message);
        res.status(500).json({
            status: "error",
            message: "Server Error",
        });
    }
};

const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                status: "fail",
                message: "Please provide email and password",
            });
        }

        const user = await User.findOne({ email });

        if (user && (await user.matchPassword(password))) {
            // Notify the user about a new login
            await createNotification(
                user._id, 
                "New Login Detected", 
                `Successfully logged in from ${req.ip || 'unknown IP'}`, 
                "info", 
                "Security"
            );

            res.json({
                status: "success",
                message: "Login successful",
                data: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    token: generateToken(user._id),
                },
            });
        } else {
            res.status(401).json({
                status: "fail",
                message: "Invalid email or password",
            });
        }
    } catch (error) {
        console.error("Login Error:", error.message);
        res.status(500).json({
            status: "error",
            message: "Server Error",
        });
    }
};

const getUserProfile = async (req, res) => {
    try {
        const user = await User.findById(req.user._id);

        if (user) {
            res.json({
                status: "success",
                data: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                },
            });
        } else {
            res.status(404).json({
                status: "fail",
                message: "User not found",
            });
        }
    } catch (error) {
        console.error("Profile Error:", error.message);
        res.status(500).json({
            status: "error",
            message: "Server Error",
        });
    }
};

const forgotPassword = async (req, res) => {
    try {
        const { email } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            return res.status(404).json({ status: "fail", message: "User not found with this email" });
        }

        const resetToken = crypto.randomBytes(20).toString("hex");

        user.resetPasswordToken = crypto
            .createHash("sha256")
            .update(resetToken)
            .digest("hex");

        user.resetPasswordExpire = Date.now() + 10 * 60 * 1000;

        await user.save();

        // Note: In a real app, we would send this link via email. 
        // For now, we'll just log it to the console so you can see it.
        
        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;
        
        console.log("\n--- 📧 PASSWORD RESET EMAIL (SIMULATED) ---");
        console.log(`To: ${email}`);
        console.log(`Subject: Password Reset Request`);
        console.log(`Link: ${resetUrl}`);
        console.log("-------------------------------------------\n");

        res.status(200).json({
            status: "success",
            message: "If an account with that email exists, a reset link has been sent to your inbox."
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

const resetPassword = async (req, res) => {
    try {
        const { token } = req.params;
        const { password } = req.body;

        const hashedToken = crypto
            .createHash("sha256")
            .update(token)
            .digest("hex");

        const user = await User.findOne({
            resetPasswordToken: hashedToken,
            resetPasswordExpire: { $gt: Date.now() }
        });

        if (!user) {
            return res.status(400).json({ status: "fail", message: "Invalid or expired token" });
        }

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save();

        // Notify the user that their password was changed
        await createNotification(
            user._id,
            "Password Changed",
            "Your password was successfully reset using the forgot password flow.",
            "success",
            "Security"
        );

        res.status(200).json({
            status: "success",
            message: "Password reset successful",
            data: {
                token: generateToken(user._id)
            }
        });
    } catch (error) {
        res.status(500).json({ status: "error", message: error.message });
    }
};

module.exports = {
    registerUser,
    loginUser,
    getUserProfile,
    forgotPassword,
    resetPassword
};
