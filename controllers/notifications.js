const mongoose = require("mongoose");
const Notification = require("../models/Notification");

async function index(req, res) {
  try {
    const notifications = await Notification.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(30)
      .populate("task", "title");
    res.status(200).json(notifications);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function markRead(req, res) {
  try {
    const { notificationId } = req.params;
    if (!mongoose.isValidObjectId(notificationId)) {
      return res.status(404).json({ err: "Notification not found" });
    }

    const notification = await Notification.findById(notificationId);
    if (!notification) {
      return res.status(404).json({ err: "Notification not found" });
    }
    if (notification.user.toString() !== req.user._id) {
      return res.status(403).json({ err: "Not allowed" });
    }

    notification.isRead = true;
    await notification.save();
    res.status(200).json(notification);
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

async function markAllRead(req, res) {
  try {
    await Notification.updateMany(
      { user: req.user._id, isRead: false },
      { isRead: true }
    );
    res.status(200).json({ message: "All notifications marked as read" });
  } catch (error) {
    res.status(500).json({ err: error.message });
  }
}

module.exports = { index, markRead, markAllRead };
