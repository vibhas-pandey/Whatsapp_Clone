const otpGenerate = require("../utils/otpGenerater");
const User = require("../models/User");
const sendOtpToEmail = require("../services/emailService");
const response = require("../utils/responseHandler");
const twilio = require("../services/twilioService");
const genrateToken = require("../utils/genrateToken");

// STEP 1: SEND OTP
const sendOtp = async (req, res) => {
  const { phoneNumber, phoneSuffix, email } = req.body;
  const otp = otpGenerate();
  const expiry = new Date(Date.now() + 5 * 60 * 1000);

  try {
    let user;

    //  EMAIL OTP FLOW
    if (email) {
      user = await User.findOne({ email });

      if (!user) {
        user = new User({ email });
      }

      user.emailOtp = otp;
      user.emailExpiry = expiry;

      await user.save();
      await sendOtpToEmail(email, otp);

      return response(res, 200, "OTP sent to your email", { email });
    }

    
    if (!phoneNumber || !phoneSuffix) {
      return response(res, 400, "Phone number and suffix are required");
    }

    
    const fullPhoneNumber = `${phoneSuffix}${phoneNumber}`.replace(/\s+/g, "");

    console.log("Sending OTP to:", fullPhoneNumber);

    user = await User.findOne({ phoneNumber });

    if (!user) {
      user = new User({ phoneNumber, phoneSuffix });
    }

    await twilio.sendOtpToPhoneNumber(fullPhoneNumber);

    await user.save();

    return response(res, 200, "OTP sent successfully", user);

  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error");
  }
};

// STEP 2: VERIFY OTP
const verifyOtp = async (req, res) => {
  const { phoneNumber, phoneSuffix, email, otp } = req.body;

  try {
    let user;

    //  EMAIL OTP VERIFY
    if (email) {
      user = await User.findOne({ email });

      if (!user) {
        return response(res, 404, "User not found");
      }

      const now = new Date();

      if (
        !user.emailOtp ||
        String(user.emailOtp) !== String(otp) ||
        now > new Date(user.emailExpiry)
      ) {
        return response(res, 400, "Invalid or expired OTP");
      }

      user.isVerified = true;
      user.emailOtp = null;
      user.emailExpiry = null;

      await user.save();
    } 
    //  PHONE OTP VERIFY
    else {
      if (!phoneNumber || !phoneSuffix) {
        return response(res, 400, "Phone number and suffix are required");
      }

      
      const fullPhoneNumber = `${phoneSuffix}${phoneNumber}`.replace(/\s+/g, "");

      console.log("Verifying OTP for:", fullPhoneNumber);

      user = await User.findOne({ phoneNumber });

      if (!user) {
        return response(res, 404, "User not found");
      }

      const result = await twilio.verifyOtp(fullPhoneNumber, otp);

      if (result.status !== "approved") {
        return response(res, 400, "Invalid OTP");
      }

      user.isVerified = true;
      await user.save();
    }

    //  GENERATE TOKEN
    const token = genrateToken(user._id);

    res.cookie("auth_token", token, {
      httpOnly: true,
      maxAge: 1000 * 60 * 60 * 24 * 365,
    });

    return response(res, 200, "OTP verified successfully", {
      token,
      user,
    });

  } catch (error) {
    console.error(error);
    return response(res, 500, "Internal server error");
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
};