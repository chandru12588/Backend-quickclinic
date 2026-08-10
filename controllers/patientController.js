const Patient = require("../models/Patient");
const twilio = require("twilio");

const OTP_RESEND_INTERVAL = 60 * 1000;
const otpRequests = new Map();

const getTwilioVerifyClient = () => {
  const { TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, TWILIO_VERIFY_SERVICE_SID } = process.env;

  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_VERIFY_SERVICE_SID) {
    return null;
  }

  return {
    client: twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN),
    serviceSid: TWILIO_VERIFY_SERVICE_SID,
  };
};

const listPatients = async (req, res) => {
  try {
    const patients = await Patient.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      patients,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const sendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "A valid 10-digit mobile number is required",
      });
    }

    const verify = getTwilioVerifyClient();
    if (!verify) {
      return res.status(503).json({
        success: false,
        message: "SMS verification is not configured. Contact the clinic administrator.",
      });
    }

    const lastRequestedAt = otpRequests.get(mobile);
    if (lastRequestedAt && Date.now() - lastRequestedAt < OTP_RESEND_INTERVAL) {
      return res.status(429).json({
        success: false,
        message: "Please wait one minute before requesting another OTP.",
      });
    }

    await verify.client.verify.v2
      .services(verify.serviceSid)
      .verifications.create({ to: `+91${mobile}`, channel: "sms" });

    otpRequests.set(mobile, Date.now());

    return res.status(200).json({
      success: true,
      message: "OTP sent successfully",
    });
  } catch (error) {
    console.error("Send OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to generate OTP",
    });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({
        success: false,
        message: "Mobile number and OTP are required",
      });
    }

    if (!/^\d{10}$/.test(mobile) || !/^\d{4,10}$/.test(otp)) {
      return res.status(400).json({ success: false, message: "Enter a valid mobile number and OTP." });
    }

    const verify = getTwilioVerifyClient();
    if (!verify) {
      return res.status(503).json({ success: false, message: "SMS verification is not configured." });
    }

    const verification = await verify.client.verify.v2
      .services(verify.serviceSid)
      .verificationChecks.create({ to: `+91${mobile}`, code: otp });

    if (verification.status !== "approved") {
      return res.status(401).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    otpRequests.delete(mobile);
    const patient = await Patient.findOneAndUpdate(
      { mobile },
      { $setOnInsert: { mobile, name: "Patient User" }, $set: { status: "active" } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      patient: { name: patient.name, mobile: patient.mobile },
    });
  } catch (error) {
    console.error("Verify OTP Error:", error);

    return res.status(500).json({
      success: false,
      message: "OTP verification failed",
    });
  }
};

module.exports = {
  sendOtp,
  verifyOtp,
  listPatients,
};
