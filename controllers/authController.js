const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const Admin = require("../models/Admin");
const sendEmail = require("../utils/sendEmail");
const crypto = require("crypto");

exports.register = async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    password,
    phoneNumber,
    dateOfBirth,
    address,
    city,
    state,
    zipCode,
    ssnLast4,
  } = req.body;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser)
      return res.status(400).json({ message: "Email already registered." });

    // Hash password before creating user
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const user = new User({
      firstName,
      lastName,
      email,
      password: hashedPassword, // Store the hashed version
      phoneNumber,
      dateOfBirth,
      address,
      city,
      state,
      zipCode,
      ssnLast4,
    });

    await user.save();

    res.status(201).json({ 
      message: "Registration successful. Awaiting admin approval." 
    });
  } catch (err) {
    res.status(500).json({ 
      message: "Error registering user", 
      error: err.message 
    });
  }
};

exports.login = async (req, res) => {
  const { email, password } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (!user.isApproved)
      return res.status(403).json({ 
        message: "User not approved by admin yet." 
      });

    // Compare provided password with stored hash
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch)
      return res.status(401).json({ message: "Invalid credentials" });

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = otp;
    user.otpExpires = expiry;
    await user.save();

    const emailHtml = `<p>Your OTP is: <b>${otp}</b></p><p>It expires in 10 minutes.</p>`;
    await sendEmail(user.email, "Your Login OTP", emailHtml);

    res.json({ 
      message: "OTP sent to email", 
      email: user.email 
    });
  } catch (err) {
    res.status(500).json({ 
      message: "Login error", 
      error: err.message 
    });
  }
};

exports.verifyOtp = async (req, res) => {
  const { email, otp } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user || user.otp !== otp) {
      return res.status(400).json({ message: "Invalid OTP" });
    }

    if (user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "OTP expired" });
    }

    // Clear OTP
    user.otp = null;
    user.otpExpires = null;
    await user.save();

    const token = jwt.sign(
      { id: user._id, role: user.role },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    res.json({ message: "Login successful", token });
  } catch (err) {
    res
      .status(500)
      .json({ message: "OTP verification error", error: err.message });
  }
};

exports.resendOtp = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    if (!user.isApproved)
      return res
        .status(403)
        .json({ message: "User not approved by admin yet." });

    // Generate new OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    user.otp = otp;
    user.otpExpires = expiry;
    await user.save();

    const emailHtml = `<p>Your new OTP is: <b>${otp}</b></p><p>It expires in 10 minutes.</p>`;
    await sendEmail(user.email, "Your Resend OTP", emailHtml);

    res.json({ message: "New OTP sent to email", email: user.email });
  } catch (err) {
    res
      .status(500)
      .json({ message: "Error resending OTP", error: err.message });
  }
};

// exports.resetPassword = async (req, res) => {
//   const { email, newPassword } = req.body;

//   try {
//     const user = await User.findOne({ email });
//     if (!user) return res.status(400).json({ message: "User not found" });

//     const hashedPassword = await bcrypt.hash(newPassword, 10);
//     user.password = hashedPassword;
//     await user.save();

//     res.json({ message: "Password reset successful" });
//   } catch (err) {
//     res
//       .status(500)
//       .json({ message: "Error resetting password", error: err.message });
//   }
// };

exports.forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: "User not found" });

    // In your forgotPassword controller:
const resetToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
  expiresIn: '1h'
});

// MUST save BOTH the token and expiration to the user document
user.resetToken = resetToken;
user.resetTokenExpires = Date.now() + 3600000; // 1 hour in ms
await user.save();

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;
    const emailHtml = `<p>Click the link below to reset your password:</p><p><a href="${resetLink}">${resetLink}</a></p><p>This link will expire in 1 hour.</p>`;
    await sendEmail(user.email, "Password Reset Request", emailHtml);

    res.json({
      message: "Password reset link sent to email",
      email: user.email,
    });
  } catch (err) {
    res.status(500).json({
      message: "Error processing forgot password request",
      error: err.message,
    });
  }
};

// exports.resetPassword = async (req, res) => {
//    console.log('Reset password endpoint hit');
//   console.log('Token received:', req.params.token);
//   console.log('Password received:', req.body.password);
//   try {
//     // Validate password
//     if (!req.body.password || req.body.password.length < 8) {
//       return res
//         .status(400)
//         .json({ message: "Password must be at least 8 characters long" });
//     }

//     const user = await User.findOne({
//       resetToken: req.params.token,
//       resetTokenExpires: { $gt: Date.now() },
//     });

//     if (!user) {
//       return res.status(400).json({ message: "Token is invalid or expired" });
//     }

//     const salt = await bcrypt.genSalt(10);
//     user.password = await bcrypt.hash(req.body.password, salt);
//      user.resetToken = undefined;
//     user.resetTokenExpires = undefined;
//     await user.save();

//     res.json({
//       success: true,
//       message: "Password updated successfully",
//       email: user.email,
//     });
//   } catch (err) {
//     console.error("Reset password error:", err);
//     res.status(500).json({ message: "Server error during password reset" });
//   }
// };

// Add this to your existing authController.js

exports.resetPassword = async (req, res) => {
  try {
    const user = await User.findOne({
      resetToken: req.params.token,
      resetTokenExpires: { $gt: Date.now() }
    });

    if (!user) {
      return res.status(400).json({ 
        success: false,
        message: "Token invalid/expired" 
      });
    }

    // Hash new password before saving
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(req.body.password, salt);
    user.resetToken = undefined;
    user.resetTokenExpires = undefined;
    await user.save();

    return res.status(200).json({ 
      success: true,
      message: "Password updated successfully",
      email: user.email 
    });

  } catch (err) {
    return res.status(500).json({ 
      success: false,
      message: "Server error" 
    });
  }
};

exports.adminLogin = async (req, res) => {
  const { username, password } = req.body;

  try {
    // Check if admin exists
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(404).json({ message: "Admin not found" });
    }

    // Compare password
    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    // Generate JWT token
    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    res.json({ token, admin: { id: admin._id, username: admin.username } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

// const adminLoginLimiter = rateLimit({
//   windowMs: 15 * 60 * 1000, // 15 minutes
//   max: 5, // limit each IP to 5 requests per windowMs
//   message: "Too many login attempts, please try again later"
// });

// exports.adminLoginLimiter = adminLoginLimiter;
