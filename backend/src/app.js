const express = require("express");
const cors = require("cors");
const authRoutes = require("./routes/authRoutes");
const apiRoutes = require("./routes/apiRoutes");
const gatewayRoutes = require("./routes/gatewayRoutes");
const billingRoutes = require("./routes/billingRoutes");
const analyticsRoutes = require("./routes/analyticsRoutes");
const notificationRoutes = require("./routes/notificationRoutes");

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.get("/", (req, res) => {
    res.status(200).json({
        message: "MeterFlow API running 🚀",
        status: "success",
    });
});

app.get("/api/test", (req, res) => {
    res.status(200).json({ message: "API working ✅" });
});

app.use("/api/auth", authRoutes);
app.use("/api/gateway", gatewayRoutes);
app.use("/api/apis", apiRoutes);
app.use("/api/billing", billingRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/notifications", notificationRoutes);

app.use((req, res) => {
    res.status(404).json({
        status: "fail",
        message: "Route not found",
    });
});

app.use((err, req, res, next) => {
    console.error(err.stack);

    res.status(500).json({
        status: "error",
        message: "Something went wrong! " + err.message,
    });
});

module.exports = app;