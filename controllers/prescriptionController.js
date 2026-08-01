const cloudinary = require("../config/cloudinary");
const Prescription = require("../models/Prescription");

const listPrescriptions = async (req, res) => {
  try {
    const prescriptions = await Prescription.find().sort({ createdAt: -1 }).lean();

    return res.status(200).json({
      success: true,
      prescriptions,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const uploadPrescription = async (req, res) => {
  try {
    const { patientName, medication, dosage, note } = req.body;

    if (!patientName || !medication) {
      return res.status(400).json({
        success: false,
        message: "Patient name and medication are required",
      });
    }

    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: "Prescription image is required",
      });
    }

    if (
      !process.env.CLOUDINARY_CLOUD_NAME ||
      !process.env.CLOUDINARY_API_KEY ||
      !process.env.CLOUDINARY_API_SECRET
    ) {
      return res.status(500).json({
        success: false,
        message: "Cloudinary environment variables are not configured",
      });
    }

    const uploadStream = () =>
      new Promise((resolve, reject) => {
        const bufferStream = cloudinary.uploader.upload_stream(
          {
            folder: "quicklinic/prescriptions",
            resource_type: "auto",
          },
          (error, result) => {
            if (error) {
              reject(error);
              return;
            }

            resolve(result);
          }
        );

        bufferStream.end(req.file.buffer);
      });

    const uploadResult = await uploadStream();

    const prescription = await Prescription.create({
      patientName,
      medication,
      dosage: dosage || "",
      note: note || "",
      imageUrl: uploadResult.secure_url,
      imagePublicId: uploadResult.public_id,
    });

    return res.status(201).json({
      success: true,
      message: "Prescription uploaded and saved successfully",
      prescription,
    });
  } catch (error) {
    console.error("Upload Prescription Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message || "Failed to upload prescription image",
    });
  }
};

module.exports = {
  listPrescriptions,
  uploadPrescription,
};
