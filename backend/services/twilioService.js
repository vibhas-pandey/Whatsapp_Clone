const twilio = require("twilio");

// twilio credentials from .env
const accountSid = process.env.TWILIO_SID; // ✅ FIXED
const authToken = process.env.TWILIO_AUTH_TOKEN;
const serviceId = process.env.TWILIO_SERVICE_SID;

const client = twilio(accountSid, authToken);

// SEND OTP
const sendOtpToPhoneNumber = async (phoneNumber) => {
  try {
    console.log("sending otp to this number", phoneNumber);

    if (!phoneNumber) {
      throw new Error("Phone number is required");
    }

    const response = await client.verify.v2
      .services(serviceId)
      .verifications.create({   // ✅ FIXED (plural)
        to: phoneNumber,
        channel: "sms",
      });

    console.log("OTP sent response:", response);
    return response;
  } catch (error) {
    console.error(error);
    throw new Error("failed to send otp");
  }
};

// VERIFY OTP
const verifyOtp = async (phoneNumber, otp) => {
  try {
    const response = await client.verify.v2
      .services(serviceId)
      .verificationChecks.create({
        to: phoneNumber,
        code: otp,
      });

    console.log("OTP verify response:", response);
    return response;
  } catch (error) {
    console.error(error);
    throw new Error("otp verification failed");
  }
};

module.exports = {
  sendOtpToPhoneNumber,
  verifyOtp,
};