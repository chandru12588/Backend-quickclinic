const crypto = require("crypto");
const Payment = require("../models/Payment");

const PAYMENT_SERVICES = {
  consultation: { description: "Clinic consultation fee", amount: Number(process.env.CONSULTATION_FEE || 450) },
  "lab-test": { description: "Lab test fee", amount: Number(process.env.LAB_TEST_FEE || 720) },
};

const getRazorpayAuthHeader = () => {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) return null;
  return `Basic ${Buffer.from(`${RAZORPAY_KEY_ID}:${RAZORPAY_KEY_SECRET}`).toString("base64")}`;
};

const createPaymentLink = async (req, res) => {
  try {
    const { patientMobile, service } = req.body;
    const selectedService = PAYMENT_SERVICES[service];
    const amountInPaise = Math.round(Number(selectedService?.amount) * 100);
    const authHeader = getRazorpayAuthHeader();

    if (!/^\d{10}$/.test(patientMobile) || !selectedService || !Number.isInteger(amountInPaise) || amountInPaise < 100) {
      return res.status(400).json({ success: false, message: "A valid patient and billable service are required." });
    }
    if (!authHeader || !process.env.PAYMENT_CALLBACK_URL) {
      return res.status(503).json({ success: false, message: "Payments are not configured. Contact the clinic administrator." });
    }

    const razorpayResponse = await fetch("https://api.razorpay.com/v1/payment_links", {
      method: "POST",
      headers: { Authorization: authHeader, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        description: selectedService.description,
        callback_url: process.env.PAYMENT_CALLBACK_URL,
        callback_method: "get",
      }),
    });
    const razorpayLink = await razorpayResponse.json();
    if (!razorpayResponse.ok) {
      throw new Error(razorpayLink.error?.description || "Unable to create payment link");
    }

    const payment = await Payment.create({
      patientMobile,
      description: selectedService.description,
      amount: amountInPaise,
      razorpayPaymentLinkId: razorpayLink.id,
      checkoutUrl: razorpayLink.short_url,
    });
    return res.status(201).json({ success: true, payment: { id: payment.id, checkoutUrl: payment.checkoutUrl } });
  } catch (error) {
    console.error("Create payment link error:", error);
    return res.status(500).json({ success: false, message: "Unable to start payment." });
  }
};

const listPayments = async (req, res) => {
  try {
    const { patientMobile } = req.query;
    if (!/^\d{10}$/.test(patientMobile || "")) {
      return res.status(400).json({ success: false, message: "A valid patient mobile number is required." });
    }
    const payments = await Payment.find({ patientMobile }).sort({ createdAt: -1 }).lean();
    return res.json({ success: true, payments });
  } catch (error) {
    return res.status(500).json({ success: false, message: "Unable to load payments." });
  }
};

const handleRazorpayWebhook = async (req, res) => {
  const signature = req.get("X-Razorpay-Signature");
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const expected = secret && crypto.createHmac("sha256", secret).update(req.body).digest("hex");
  if (!signature || !expected || signature.length !== expected.length || !crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected))) {
    return res.status(400).json({ success: false, message: "Invalid webhook signature." });
  }

  const event = JSON.parse(req.body.toString("utf8"));
  if (event.event === "payment_link.paid") {
    const entity = event.payload.payment_link.entity;
    await Payment.findOneAndUpdate(
      { razorpayPaymentLinkId: entity.id },
      { status: "paid", razorpayPaymentId: event.payload.payment.entity.id }
    );
  }
  return res.status(200).json({ success: true });
};

module.exports = { createPaymentLink, listPayments, handleRazorpayWebhook };
