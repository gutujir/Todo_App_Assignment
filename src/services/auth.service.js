import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import transporter from "../config/nodemailer.js";
import userModel from "../models/user.model.js";
import { emailTemplates } from "../config/emailTemplates.js";

export const registerService = async ({ name, email, password }) => {
  // Check if user exists
  const existingUser = await userModel.findOne({ email });
  if (existingUser) {
    throw new Error("User already exists");
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, 10);

  // Create user
  const user = new userModel({
    name,
    email,
    password: hashedPassword,
  });
  await user.save();

  // Generate JWT
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });

  // Send welcome email
  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: user.email,
    ...emailTemplates.welcome({ name: user.name, email: user.email }),
  };
  let emailError = null;
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    emailError = err.message;
  }

  return { user, token, emailError };
};

// LOGIN SERVICE
export const loginService = async ({ email, password }) => {
  const user = await userModel.findOne({ email });
  if (!user) {
    throw new Error("User does not exist");
  }
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new Error("Invalid Credentials");
  }
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  });
  return { user, token };
};

// LOGOUT SERVICE
export const logoutService = async (res) => {
  res.clearCookie("token", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: process.env.NODE_ENV === "production" ? "none" : "strict",
  });
};

// SEND VERIFY OTP SERVICE
export const sendVerifyOtpService = async (userId) => {
  const user = await userModel.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  if (user.isAccountVerified) {
    throw new Error("Account already verified");
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  user.verifyOtp = otp;
  user.verifyOtpExpireAt = Date.now() + 24 * 60 * 60 * 1000; // 1 day
  await user.save();
  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: user.email,
    ...emailTemplates.verifyOtp({ name: user.name, otp }),
  };
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error("OTP email send error:", err);
    throw new Error("Failed to send OTP email: " + err.message);
  }
};

// VERIFY EMAIL SERVICE
export const verifyEmailService = async (userId, otp) => {
  const user = await userModel.findById(userId);
  if (!user) {
    throw new Error("User not found");
  }
  if (user.verifyOtp === "" || user.verifyOtp !== otp) {
    throw new Error("Invalid OTP");
  }
  if (user.verifyOtpExpireAt < Date.now()) {
    throw new Error("OTP has expired");
  }
  user.isAccountVerified = true;
  user.verifyOtp = "";
  user.verifyOtpExpireAt = 0;
  await user.save();
  return user;
};

// SEND PASSWORD RESET OTP SERVICE
export const sendPasswordResetOtpService = async (email) => {
  const user = await userModel.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }
  const otp = String(Math.floor(100000 + Math.random() * 900000));
  user.resetOtp = otp;
  user.resetOtpExpireAt = Date.now() + 15 * 60 * 1000; // 15 min
  await user.save();
  const mailOptions = {
    from: process.env.SENDER_EMAIL,
    to: user.email,
    ...emailTemplates.passwordResetOtp({ name: user.name, otp }),
  };
  try {
    await transporter.sendMail(mailOptions);
  } catch (err) {
    console.error("Password reset OTP email send error:", err);
    throw new Error("Failed to send password reset OTP email: " + err.message);
  }
};

// RESET PASSWORD SERVICE
export const resetPasswordService = async (email, otp, newPassword) => {
  const user = await userModel.findOne({ email });
  if (!user) {
    throw new Error("User not found");
  }
  if (user.resetOtp === "" || user.resetOtp !== otp) {
    throw new Error("Invalid OTP");
  }
  if (user.resetOtpExpireAt < Date.now()) {
    throw new Error("OTP has expired");
  }
  const hashedPassword = await bcrypt.hash(newPassword, 10);
  user.password = hashedPassword;
  user.resetOtp = "";
  user.resetOtpExpireAt = 0;
  await user.save();
};
