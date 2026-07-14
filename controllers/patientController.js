const crypto = require("crypto");

const otpStore = new Map();

const generateOtp = () => Math.floor(1000 + Math.random() * 9000).toString();

const sendOtp = async (req, res) => {
  try {
    const { mobile } = req.body;

    if (!mobile || mobile.length !== 10) {
      return res.status(400).json({ success: false, message: "A valid 10-digit mobile number is required" });
    }

    const otp = generateOtp();
    otpStore.set(mobile, { otp, createdAt: Date.now() });

    res.status(200).json({
      success: true,
      message: `OTP sent to ${mobile}. For demo purposes, use ${otp}`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const verifyOtp = async (req, res) => {
  try {
    const { mobile, otp } = req.body;

    if (!mobile || !otp) {
      return res.status(400).json({ success: false, message: "Mobile number and OTP are required" });
    }

    const stored = otpStore.get(mobile);
    if (!stored || stored.otp !== otp) {
      return res.status(401).json({ success: false, message: "Invalid OTP" });
    }

    otpStore.delete(mobile);

    res.status(200).json({
      success: true,
      message: "OTP verified successfully",
      patient: {
        name: "Patient User",
        mobile,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = { sendOtp, verifyOtp };
