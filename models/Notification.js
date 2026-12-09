const mongoose = require("mongoose");

const notificationSchema = new mongoose.Schema(
  {
    // who receives the notification
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    // the task it is about (optional)
    task: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },

    // what happened, and the text we show
    type: {
      type: String,
      enum: [
        "new_application",
        "application_accepted",
        "application_rejected",
        "new_review",
      ],
      required: true,
    },
    message: {
      type: String,
      required: true,
    },

    // false until the user opens it
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

const Notification = mongoose.model("Notification", notificationSchema);

module.exports = Notification;
