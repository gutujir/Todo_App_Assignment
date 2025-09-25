import express from "express";
import userModel from "../models/user.model.js";
import jwt from "jsonwebtoken";
import {
  loginService,
  registerService,
  logoutService,
  sendPasswordResetOtpService,
  resetPasswordService,
  sendVerifyOtpService,
  verifyEmailService,
} from "../services/auth.service.js";

const router = express.Router();

// Middleware to require authentication for account page
function requireAuthUI(req, res, next) {
  const token = req.cookies.token;
  if (!token) return res.redirect("/auth/login");
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.userId = decoded.id;
    next();
  } catch {
    return res.redirect("/auth/login");
  }
}

// Account settings page
router.get("/account", requireAuthUI, async (req, res) => {
  try {
    const user = await userModel.findById(req.userId);
    res.render("account", { user, error: null, success: null });
  } catch (error) {
    res.render("account", { user: {}, error: error.message, success: null });
  }
});

// Update name/email or send verify OTP
router.post("/account", requireAuthUI, async (req, res) => {
  const { name, email, action } = req.body;
  try {
    const user = await userModel.findById(req.userId);
    if (action === "update") {
      user.name = name;
      user.email = email;
      await user.save();
      return res.render("account", {
        user,
        error: null,
        success: "Account information saved successfully.",
      });
    } else if (action === "send-verify-otp") {
      await sendVerifyOtpService(req.userId);
      return res.render("account", {
        user,
        error: null,
        success: "Verification OTP sent to your email.",
      });
    }
    res.render("account", { user, error: "Unknown action.", success: null });
  } catch (error) {
    const user = await userModel.findById(req.userId);
    res.render("account", { user, error: error.message, success: null });
  }
});

// Verify account with OTP
router.post("/account/verify", requireAuthUI, async (req, res) => {
  const { otp } = req.body;
  try {
    await verifyEmailService(req.userId, otp);
    const user = await userModel.findById(req.userId);
    res.render("account", {
      user,
      error: null,
      success: "Account verified successfully.",
    });
  } catch (error) {
    const user = await userModel.findById(req.userId);
    res.render("account", { user, error: error.message, success: null });
  }
});

// Forgot Password page
router.get("/forgot-password", (req, res) => {
  res.render("forgot-password", { error: null, success: null });
});

// Handle send-reset-otp POST
router.post("/send-reset-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.render("forgot-password", {
      error: "Email is required",
      success: null,
    });
  }
  try {
    await sendPasswordResetOtpService(email);
    return res.render("forgot-password", {
      error: null,
      success: "OTP sent to your email. Please check your inbox.",
    });
  } catch (error) {
    return res.render("forgot-password", {
      error: error.message,
      success: null,
    });
  }
});

// Reset Password page
router.get("/reset-password", (req, res) => {
  res.render("reset-password", { error: null, success: null });
});

// Handle reset-password POST
router.post("/reset-password", async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.render("reset-password", {
      error: "All fields are required",
      success: null,
    });
  }
  try {
    await resetPasswordService(email, otp, newPassword);
    return res.render("reset-password", {
      error: null,
      success: "Password has been reset successfully. You can now login.",
    });
  } catch (error) {
    return res.render("reset-password", {
      error: error.message,
      success: null,
    });
  }
});

// Login page
router.get("/login", (req, res) => {
  res.render("login", { error: null });
});

// Login POST (UI)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render("login", { error: "Email and Password are required" });
  }
  try {
    const { user, token } = await loginService({ email, password });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.redirect("/todos");
  } catch (error) {
    return res.render("login", { error: error.message });
  }
});

// Register page
router.get("/register", (req, res) => {
  res.render("register", { error: null });
});

// Register POST (UI)
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.render("register", { error: "All fields are required" });
  }
  try {
    const { user, token, emailError } = await registerService({
      name,
      email,
      password,
    });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    // Optionally show emailError in UI
    return res.redirect("/todos");
  } catch (error) {
    return res.render("register", { error: error.message });
  }
});

// Removed duplicate declaration of router

// Middleware: redirect to /todos if already authenticated
function redirectIfAuthenticated(req, res, next) {
  const token = req.cookies.token;
  if (token) {
    try {
      jwt.verify(token, process.env.JWT_SECRET);
      return res.redirect("/todos");
    } catch {}
  }
  next();
}

// Login page
router.get("/login", redirectIfAuthenticated, (req, res) => {
  res.render("login", { error: null, success: null });
});

// Login POST (UI)
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.render("login", {
      error: "Email and Password are required",
      success: null,
    });
  }
  try {
    const { user, token } = await loginService({ email, password });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    return res.redirect("/todos");
  } catch (error) {
    return res.render("login", { error: error.message, success: null });
  }
});

// Register page
router.get("/register", redirectIfAuthenticated, (req, res) => {
  res.render("register", { error: null, success: null });
});

// Register POST (UI)
router.post("/register", async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password) {
    return res.render("register", {
      error: "All fields are required",
      success: null,
    });
  }
  try {
    const { user, token, emailError } = await registerService({
      name,
      email,
      password,
    });
    res.cookie("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    // Optionally show emailError in UI
    if (emailError) {
      return res.render("register", {
        error: null,
        success: "Registered, but welcome email failed to send.",
      });
    }
    return res.redirect("/todos");
  } catch (error) {
    return res.render("register", { error: error.message, success: null });
  }
});

// Logout (UI)
router.post("/logout", async (req, res) => {
  await logoutService(res);
  res.redirect("/");
});

export default router;
