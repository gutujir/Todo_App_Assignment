export const emailTemplates = {
  welcome: ({ name, email }) => ({
    subject: "Welcome to Our Platform",
    text: `Welcome to our platform, ${name}! We're glad to have you on board. Your account has been successfully created with email id: ${email}.`,
    html: `<h2>Welcome to Our Platform, ${name}!</h2><p>We're glad to have you on board.<br>Your account has been successfully created with email id: <b>${email}</b>.</p>`,
  }),

  verifyOtp: ({ name, otp }) => ({
    subject: "Your Account Verification OTP",
    text: `Hello ${name},\nYour OTP for account verification is: ${otp}. This OTP is valid for 1 day.`,
    html: `<h2>Account Verification</h2><p>Hello ${name},<br>Your OTP for account verification is: <b>${otp}</b>.<br>This OTP is valid for 1 day.</p>`,
  }),

  passwordResetOtp: ({ name, otp }) => ({
    subject: "Your Password Reset OTP",
    text: `Hello ${name},\nUse the following OTP to reset your password: ${otp}. This OTP is valid for 15 minutes.`,
    html: `<h2>Password Reset</h2><p>Hello ${name},<br>Use the following OTP to reset your password: <b>${otp}</b>.<br>This OTP is valid for 15 minutes.</p>`,
  }),
};
