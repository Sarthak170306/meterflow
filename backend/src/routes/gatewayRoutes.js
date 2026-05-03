const express = require("express");
const { handleGatewayRequest } = require("../controllers/gatewayController");

const router = express.Router();

// Wildcard route to catch all requests meant for proxying
router.all(/^\/(.*)/, handleGatewayRequest);

module.exports = router;
