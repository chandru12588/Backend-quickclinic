const Patient = require("../models/Patient");

const otpStore = new Map();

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

const generateOtp = () =>
  Math.floor(1000 + Math.random() * 9000).toString();

const OTP_EXPIRY = 5 * 60 * 1000; // 5 minutes

const sendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || !/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        success: false,
        message: "A valid 10-digit mobile number is required",
      });
    }

    const otp = generateOtp();

    otpStore.set(mobile, {
      otp,
      createdAt: Date.now(),
    });

    return res.status(200).json({
      success: true,
      message: "OTP generated successfully",
      otp, // Demo OTP (Remove this in production)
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

    const storedOtp = otpStore.get(mobile);

    if (!storedOtp) {
      return res.status(400).json({
        success: false,
        message: "OTP not found. Please request a new OTP.",
      });
    }

    if (Date.now() - storedOtp.createdAt > OTP_EXPIRY) {
      otpStore.delete(mobile);

      return res.status(400).json({
        success: false,
        message: "OTP has expired. Please request a new OTP.",
      });
    }

    if (storedOtp.otp !== otp) {
      return res.status(401).json({
        success: false,
        message: "Invalid OTP",
      });
    }

    otpStore.delete(mobile);

    return res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      patient: {
        name: "Patient User",
        mobile,
      },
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