const mongoose = require("mongoose");
const User = require("../models/User");

const EDITABLE_FIELDS = ["bio", "skills", "area", "whatsappNumber", "companyName", "crNumber"];

async function show(req, res) {
  try {
    const { userId } = req.params;
    if (!mongoose.isValidObjectId(userId)) {
      return res.status(404).json({ err: "User not found" });
    }

    const user = await User.findById(userId).select("-password -email");
    if (!user) {
      return res.status(404).json({ err: "User not found" });
    }
    res.status(200).json(user);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function update(req, res) {
  try {
    const { userId } = req.params;
    if (userId !== req.user._id) {
      return res.status(403).json({ err: "Not allowed" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ err: "User not found" });
    }

    EDITABLE_FIELDS.forEach((field) => {
      if (req.body[field] !== undefined) {
        user[field] = req.body[field];
      }
    });

    await user.save();
    res.status(200).json(user);
  } catch (error) {
    if (error.name === "ValidationError" || error.name === "CastError") {
      return res.status(400).json({ err: error.message });
    }
    res.status(500).json({ err: error.message });
  }
}

module.exports = { show, update };
