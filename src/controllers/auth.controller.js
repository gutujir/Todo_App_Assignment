import {
  registerService,
  loginService,
  logoutService,
  sendVerifyOtpService,
  verifyEmailService,
  sendPasswordResetOtpService,
  resetPasswordService,
} from "../services/auth.service.js";

export const register = async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return res.json({ success: false, message: "Missing Details" });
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
    if (emailError) {
      return res.json({
        success: true,
        message: "User Registered, but welcome email failed to send",
        user,
        emailError,
      });
    }
    res.json({
      success: true,
      message: "User Registered Successfully",
      user,
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.json({
      success: false,
      message: "Email and Password are required",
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
    return res.json({ success: true, message: "Login Successful", user });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    await logoutService(res);
    return res.json({ success: true, message: "Logged Out Successfully" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Send OTP for Email Verification
export const sendVerifyOtp = async (req, res) => {
  try {
    const userId = req.userId;
    await sendVerifyOtpService(userId);
    res.json({ success: true, message: "Verification OTP sent to your email" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Verify Email with OTP
export const verifyEmail = async (req, res) => {
  const { otp } = req.body;
  const userId = req.userId;
  if (!userId || !otp) {
    return res.json({ success: false, message: "Missing Details" });
  }
  try {
    const user = await verifyEmailService(userId, otp);
    return res.json({
      success: true,
      message: "Email verified successfully",
      user,
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Check if User is Authenticated
export const isAuthenticated = async (req, res) => {
  try {
    return res.json({ success: true, message: "User is authenticated" });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Send Password Reset OTP
export const sendPasswordResetOtp = async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.json({ success: false, message: "Email is required" });
  }
  try {
    await sendPasswordResetOtpService(email);
    return res.json({
      success: true,
      message: "Password reset OTP sent to your email",
    });
  } catch (error) {
    res.json({ success: false, message: error.message });
  }
};

// Reset Password using OTP
export const resetPassword = async (req, res) => {
  const { email, otp, newPassword } = req.body;
  if (!email || !otp || !newPassword) {
    return res.json({
      success: false,
      message: "Email, OTP, and new password are required",
    });
  }
  try {
    await resetPasswordService(email, otp, newPassword);
    return res.json({
      success: true,
      message: "Password has been reset successfully",
    });
  } catch (error) {
    return res.json({ success: false, message: error.message });
  }
};
