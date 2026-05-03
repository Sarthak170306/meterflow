const express = require("express");
const { createApi, getApis, generateApiKey, getApiKeys, revokeApiKey, rotateApiKey } = require("../controllers/apiController");
const { protect } = require("../middleware/authMiddleware");
const { checkOwnership } = require("../middleware/ownershipMiddleware");

const router = express.Router();

router.use(protect); // All routes require authentication

router.post("/", createApi);
router.get("/", getApis);

// Resource-specific routes with ownership check
router.post("/:apiId/keys", checkOwnership, generateApiKey);
router.get("/:apiId/keys", checkOwnership, getApiKeys);
router.put("/keys/:keyId/revoke", revokeApiKey);
router.post("/keys/:keyId/rotate", rotateApiKey);

module.exports = router;
