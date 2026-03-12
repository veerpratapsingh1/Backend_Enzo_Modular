const express = require("express");
const cors = require("cors");
const nodemailer = require("nodemailer");
require("dotenv").config();

const app = express();

/* ── CORS ── */
app.use(
  cors({
    origin: [
      "https://enzomodularinteriors.com",
      "https://www.enzomodularinteriors.com",
      "http://localhost:5173",
      "http://localhost:3000",
    ],
    methods: ["GET", "POST"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

/* ── MAIL TRANSPORTER ── */
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // No spaces in app password!
  },
});

/* ── HEALTH / WAKE-UP ROUTE (frontend pings this) ── */
app.get("/api/health", (req, res) => {
  res.status(200).json({ status: "ok" });
});

/* ── ROOT ROUTE ── */
app.get("/", (req, res) => {
  res.send("Enzo Modular API is running ✅");
});

/* ── CONTACT FORM API ── */
app.post("/api/contact", async (req, res) => {
  try {
    const { name, email, phone, message } = req.body;

    if (!name || !email || !phone || !message) {
      return res.status(400).json({
        success: false,
        message: "All fields are required.",
      });
    }

    await transporter.sendMail({
      from: `"Enzo Modular Website" <${process.env.EMAIL_USER}>`,
      to: process.env.EMAIL_TO,
      subject: `New Contact Form Submission — ${name}`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 500px;">
          <h2 style="color: #8B6914;">New Contact Form Message</h2>
          <table style="width:100%; border-collapse: collapse;">
            <tr><td style="padding:8px; font-weight:bold;">Name</td><td style="padding:8px;">${name}</td></tr>
            <tr style="background:#f9f9f9"><td style="padding:8px; font-weight:bold;">Email</td><td style="padding:8px;">${email}</td></tr>
            <tr><td style="padding:8px; font-weight:bold;">Phone</td><td style="padding:8px;">${phone}</td></tr>
            <tr style="background:#f9f9f9"><td style="padding:8px; font-weight:bold;">Message</td><td style="padding:8px;">${message}</td></tr>
          </table>
        </div>
      `,
    });

    return res.status(200).json({
      success: true,
      message: "Mail sent successfully.",
    });
  } catch (error) {
    console.error("MAIL ERROR:", error);
    return res.status(500).json({
      success: false,
      message: "Server error. Could not send mail.",
    });
  }
});

/* ── START SERVER ── */
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});