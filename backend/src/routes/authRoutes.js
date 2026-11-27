
const express = require("express");
const router = express.Router();

const authController = require("../controllers/authController");
const userController = require("../controllers/userController");
const authMiddleware = require("../middleware/authMiddleware");

// Registration and login
router.post("/register", authController.registerUser);
router.post("/verify-otp", authController.verifyOtp);
router.post("/resend-otp", authController.resendOtp);
router.post("/login", authController.loginUser);

// Password recovery
router.post(
  "/forgot-password",
  authController.requestPasswordReset
);

router.post(
  "/verify-reset-otp",
  authController.verifyPasswordResetOtp
);

router.post(
  "/reset-password",
  authController.resetPassword
);

// Protected profile
router.get("/me", authMiddleware, userController.getProfile);

module.exports = router;
