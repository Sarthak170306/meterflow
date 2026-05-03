const express = require("express");
const { getDetailedLogs } = require("../controllers/analyticsController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/logs", protect, getDetailedLogs);

module.exports = router;
