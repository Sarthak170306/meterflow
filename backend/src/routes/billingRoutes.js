const express = require("express");
const router = express.Router();
const { getBillingDetails, getDashboardStats, payInvoice, getInvoices } = require("../controllers/billingController");
const { protect } = require("../middleware/authMiddleware");

router.get("/", protect, getBillingDetails);
router.get("/details", protect, getBillingDetails); // Frontend calls this
router.get("/dashboard", protect, getDashboardStats);
router.get("/stats", protect, getDashboardStats); // Frontend calls this
router.get("/invoices", protect, getInvoices);
router.post("/pay", protect, payInvoice);

module.exports = router;
