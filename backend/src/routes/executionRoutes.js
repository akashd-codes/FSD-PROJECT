
const express = require("express");

const authMiddleware = require("../middleware/authMiddleware");

const {
  runCode,
} = require("../controllers/executionController");

const router = express.Router();

// All execution routes require authentication
router.use(authMiddleware);

// Execute supported programming languages
router.post("/run", runCode);

module.exports = router;
