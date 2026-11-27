
const User = require("../models/User");
const bcrypt = require("bcryptjs");
const crypto = require("crypto");
const sendEmail = require("../utils/sendEmail");
const jwt = require("jsonwebtoken");

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validatePassword = (password) =>
  typeof password === "string" &&
  password.length >= 8 &&
  /[a-z]/.test(password) &&
  /[A-Z]/.test(password) &&
  /[0-9]/.test(password) &&
  /[^A-Za-z0-9]/.test(password);

// ==========================================
// 1. REGISTER USER
// ==========================================

const registerUser = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (
      cleanName.length < 2 ||
      !EMAIL_REGEX.test(cleanEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Enter a valid name and email address.",
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters, uppercase, lowercase, number and special character.",
      });
    }

    const existingUser = await User.findOne({
      email: cleanEmail,
    });

    if (existingUser && existingUser.isVerified) {
      return res.status(409).json({
        success: false,
        message: "Email is already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const otp = crypto.randomInt(100000, 1000000).toString();
    const otpHash = await bcrypt.hash(otp, 10);
    const otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    let user;

    if (existingUser) {
      existingUser.fullName = cleanName;
      existingUser.password = hashedPassword;
      existingUser.otpHash = otpHash;
      existingUser.otpExpiresAt = otpExpiresAt;

      user = await existingUser.save();
    } else {
      user = await User.create({
        fullName: cleanName,
        email: cleanEmail,
        password: hashedPassword,
        isVerified: false,
        otpHash,
        otpExpiresAt,
      });
    }

    try {
      await sendEmail(
        cleanEmail,
        "Verify your CodePilot account",
        `
          <div style="font-family:Arial,sans-serif;padding:20px;">
            <h2>Welcome to CodePilot!</h2>
            <p>Your email verification code is:</p>
            <h1 style="letter-spacing:8px;">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `
      );
    } catch (emailError) {
      // Remove a newly created account if its email could not be sent.
      if (!existingUser) {
        await User.deleteOne({ _id: user._id });
      } else {
        user.otpHash = null;
        user.otpExpiresAt = null;
        await user.save();
      }

      throw emailError;
    }

    return res.status(201).json({
      success: true,
      message: "Registration successful. OTP sent to your email.",
      email: cleanEmail,
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  }
};

// ==========================================
// 2. VERIFY REGISTRATION OTP
// ==========================================

const verifyOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Enter your email and valid six-digit OTP.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register again.",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    if (
      !user.otpHash ||
      !user.otpExpiresAt ||
      user.otpExpiresAt.getTime() < Date.now()
    ) {
      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new OTP.",
      });
    }

    const isMatch = await bcrypt.compare(
      String(otp),
      user.otpHash
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    user.isVerified = true;
    user.otpHash = null;
    user.otpExpiresAt = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully.",
    });
  } catch (error) {
    console.error("OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Server error during OTP verification.",
    });
  }
};

// ==========================================
// 3. RESEND REGISTRATION OTP
// ==========================================

const resendOtp = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Email address is required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found. Please register again.",
      });
    }

    if (user.isVerified) {
      return res.status(400).json({
        success: false,
        message: "Email is already verified.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    user.otpHash = await bcrypt.hash(otp, 10);
    user.otpExpiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await user.save();

    try {
      await sendEmail(
        cleanEmail,
        "Your new CodePilot verification code",
        `
          <div style="font-family:Arial,sans-serif;padding:20px;">
            <h2>CodePilot Email Verification</h2>
            <p>Your new verification code is:</p>
            <h1 style="letter-spacing:8px;">${otp}</h1>
            <p>This OTP expires in 5 minutes.</p>
          </div>
        `
      );
    } catch (emailError) {
      user.otpHash = null;
      user.otpExpiresAt = null;
      await user.save();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "A new OTP has been sent to your email.",
    });
  } catch (error) {
    console.error("Resend OTP error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to resend OTP. Please try again.",
    });
  }
};

// ==========================================
// 4. LOGIN USER
// ==========================================

const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: "Email and password are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
    });

    if (!user) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!user.isVerified) {
      return res.status(403).json({
        success: false,
        message: "Please verify your email before logging in.",
      });
    }

    const isPasswordCorrect = await bcrypt.compare(
      password,
      user.password
    );

    if (!isPasswordCorrect) {
      return res.status(401).json({
        success: false,
        message: "Invalid email or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing from environment.");
    }

    const token = jwt.sign(
      {
        userId: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      success: true,
      message: "Login successful.",
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      success: false,
      message: "Something went wrong during login.",
    });
  }
};

// ==========================================
// 5. REQUEST PASSWORD RESET OTP
// ==========================================

const requestPasswordReset = async (req, res) => {
  try {
    const { email } = req.body;

    if (!email || typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Please enter your email address.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!EMAIL_REGEX.test(cleanEmail)) {
      return res.status(400).json({
        success: false,
        message: "Please enter a valid email address.",
      });
    }

    const user = await User.findOne({
      email: cleanEmail,
      isVerified: true,
    });

    // Do not reveal whether an account exists.
    if (!user) {
      return res.status(200).json({
        success: true,
        message:
          "If a verified account exists, a reset code will be sent.",
      });
    }

    const otp = crypto.randomInt(100000, 1000000).toString();

    user.passwordResetOtpHash = await bcrypt.hash(otp, 10);
    user.passwordResetOtpExpiresAt = new Date(
      Date.now() + 5 * 60 * 1000
    );

    user.passwordResetTokenHash = null;
    user.passwordResetTokenExpiresAt = null;

    await user.save();

    try {
      await sendEmail(
        cleanEmail,
        "Your CodePilot password reset code",
        `
          <div style="font-family:Arial,sans-serif;padding:24px;">
            <h2>Password Reset</h2>
            <p>Your six-digit password reset code is:</p>
            <h1 style="letter-spacing:8px;">${otp}</h1>
            <p>This code expires in 5 minutes.</p>
            <p>If you did not request this, please ignore this email.</p>
          </div>
        `
      );
    } catch (emailError) {
      user.passwordResetOtpHash = null;
      user.passwordResetOtpExpiresAt = null;
      await user.save();
      throw emailError;
    }

    return res.status(200).json({
      success: true,
      message: "Password reset code sent to your email.",
    });
  } catch (error) {
    console.error("Password reset request error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to send reset code. Please try again.",
    });
  }
};

// ==========================================
// 6. VERIFY PASSWORD RESET OTP
// ==========================================

const verifyPasswordResetOtp = async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp || !/^\d{6}$/.test(String(otp))) {
      return res.status(400).json({
        success: false,
        message: "Email and valid six-digit OTP are required.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const user = await User.findOne({
      email: cleanEmail,
      isVerified: true,
    });

    if (
      !user ||
      !user.passwordResetOtpHash ||
      !user.passwordResetOtpExpiresAt
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid or expired OTP. Request a new code.",
      });
    }

    if (user.passwordResetOtpExpiresAt.getTime() < Date.now()) {
      user.passwordResetOtpHash = null;
      user.passwordResetOtpExpiresAt = null;
      await user.save();

      return res.status(400).json({
        success: false,
        message: "OTP expired. Please request a new code.",
      });
    }

    const isMatch = await bcrypt.compare(
      String(otp),
      user.passwordResetOtpHash
    );

    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Invalid OTP. Please try again.",
      });
    }

    const resetToken = crypto.randomBytes(32).toString("hex");

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    user.passwordResetOtpHash = null;
    user.passwordResetOtpExpiresAt = null;
    user.passwordResetTokenHash = resetTokenHash;
    user.passwordResetTokenExpiresAt = new Date(
      Date.now() + 10 * 60 * 1000
    );

    await user.save();

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully.",
      resetToken,
    });
  } catch (error) {
    console.error("Password reset OTP verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify OTP. Please try again.",
    });
  }
};

// ==========================================
// 7. RESET PASSWORD
// ==========================================

const resetPassword = async (req, res) => {
  try {
    const {
      email,
      resetToken,
      password,
      confirmPassword,
    } = req.body;

    if (!email || !resetToken || !password || !confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    if (password !== confirmPassword) {
      return res.status(400).json({
        success: false,
        message: "Passwords do not match.",
      });
    }

    if (!validatePassword(password)) {
      return res.status(400).json({
        success: false,
        message:
          "Password must contain at least 8 characters, uppercase, lowercase, number and special character.",
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    const resetTokenHash = crypto
      .createHash("sha256")
      .update(resetToken)
      .digest("hex");

    const user = await User.findOne({
      email: cleanEmail,
      isVerified: true,
      passwordResetTokenHash: resetTokenHash,
      passwordResetTokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({
        success: false,
        message:
          "Password reset session is invalid or expired. Please verify your email again.",
      });
    }

    user.password = await bcrypt.hash(password, 12);

    // Make reset authorization single-use.
    user.passwordResetTokenHash = null;
    user.passwordResetTokenExpiresAt = null;
    user.passwordResetOtpHash = null;
    user.passwordResetOtpExpiresAt = null;

    await user.save();

    return res.status(200).json({
      success: true,
      message: "Password changed successfully. Please log in.",
    });
  } catch (error) {
    console.error("Password reset error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to reset password. Please try again.",
    });
  }
};

// ==========================================
// EXPORT CONTROLLERS
// ==========================================

module.exports = {
  registerUser,
  verifyOtp,
  resendOtp,
  loginUser,
  requestPasswordReset,
  verifyPasswordResetOtp,
  resetPassword,
};
