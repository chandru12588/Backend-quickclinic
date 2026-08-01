const Appointment = require("../models/Appointment");

const listAppointments = async (req, res) => {
  try {
    const appointments = await Appointment.find().sort({ date: 1 }).lean();
    return res.status(200).json({
      success: true,
      appointments,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const createAppointment = async (req, res) => {
  try {
    const {
      patientName,
      doctorName,
      specialization,
      date,
      time,
      service,
      comments,
      status,
    } = req.body;

    if (!patientName || !doctorName || !specialization || !date || !time) {
      return res.status(400).json({
        success: false,
        message: "patientName, doctorName, specialization, date and time are required",
      });
    }

    const appointment = await Appointment.create({
      patientName,
      doctorName,
      specialization,
      date,
      time,
      service,
      comments,
      status: status || "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Appointment booked successfully",
      appointment,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  listAppointments,
  createAppointment,
};
