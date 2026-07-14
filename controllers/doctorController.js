const Doctor = require("../models/Doctor");
const bcrypt = require("bcryptjs");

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
};