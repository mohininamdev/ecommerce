import contactUsModel from "../models/contactUsModel.js";
import axios from "axios";
import dotenv from 'dotenv';

dotenv.config();

const CONTACT_US_WEBHOOK_URL = process.env.CONTACT_US_WEBHOOK_URL;

// POST /api/contact
export const submitContactUsMessage = async (req, res) => {
  try {
    const { name, email, message } = req.body;
    const user = req.user || null;
    if (!name || !email || !message) {
      return res.status(400).json({ message: "All fields are required." });
    }

    const newMessage = await contactUsModel.create({
      name,
      email,
      message,
      user: user ? user._id : null,
    });
      try {
      await axios.post(CONTACT_US_WEBHOOK_URL, {
        event: "CONTACT_US_SUBMITTED",
        id: newMessage._id,
        name,
        email,
        message,
        userId: user?._id || null,
        createdAt: newMessage.createdAt,
      });
    } catch (webhookError) {
      console.error("Webhook failed:", webhookError.message);
    }
    await newMessage.save();
    res
      .status(201)
      .json({
        success: true,
        message: "Message sent successfully.",
        newMessage,
      });
  } catch (error) {
    console.log(error);
    res.status(500).send({
      success: false,
      message: "Error In contactUs API",
    });
  }
};
// GET /api/contact (Admin only)
export const getAllContcatUsMessages = async (req, res) => {
  try {
    const messages = await contactUsModel
      .find()
      .populate("user", "name")
      .sort({ createdAt: -1 });
    res.json({ success: true, messages });
  } catch (error) {
    console.error("Fetch contact messages error:", error);
    res.status(500).json({
      success: false,
      message: "Error fetching contact messages",
      error,
    });
  }
};
