const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  generateExplanationSpeech,
  generateCode,
  debugCode,
  explainCode,
  generateTestCases,
  generateExplanationQuiz,
  visualizeWorkflow,
  optimizeCode,
  reviewCode,
} = require("../controllers/aiController");

// All AI endpoints require authentication.
router.use(authMiddleware);

// Code Generator
router.post("/generate", generateCode);

// Debug Assistant
router.post("/debug", debugCode);

// Code Explainer
router.post("/explain", explainCode);

// AI Test Case Generator
router.post("/test-cases", generateTestCases);

// Explanation quiz
router.post("/quiz", generateExplanationQuiz);

// Code explanation text-to-speech
router.post("/speech", generateExplanationSpeech);

// Workflow Visualizer
router.post("/workflow", visualizeWorkflow);

// Code Optimizer
router.post("/optimize", optimizeCode);

// Code Reviewer
router.post("/review", reviewCode);

module.exports = router;