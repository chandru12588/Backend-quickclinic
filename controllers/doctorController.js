const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");

const listDoctors = async (req, res) => {
  try {
    const doctors = await Doctor.find().sort({ createdAt: -1 }).lean();
    return res.status(200).json({
      success: true,
      doctors,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const updateDoctorStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const doctor = await Doctor.findByIdAndUpdate(
      id,
      { status },
      { new: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: "Doctor not found",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Doctor status updated",
      doctor,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const registerDoctor = async (req, res) => {
  try {
    const {
      doctorName,
      mobile,
      email,
      specialization,
      registrationNumber,
      experience,
      password,
    } = req.body;

    const existingDoctor = await Doctor.findOne({
      $or: [{ mobile }, { email }],
    });

    if (existingDoctor) {
      return res.status(400).json({
        success: false,
        message: "Doctor already exists",
      });
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const doctor = await Doctor.create({
      doctorName,
      mobile,
      email,
      specialization,
      registrationNumber,
      experience,
      password: hashedPassword,
    });

    res.status(201).json({
      success: true,
      message: "Doctor Registered Successfully",
      doctor,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  registerDoctor,
  listDoctors,
  updateDoctorStatus,
};