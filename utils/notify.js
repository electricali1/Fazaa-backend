const Notification = require("../models/Notification");

async function createNotification({ user, task, type, message }) {
  try {
    await Notification.create({ user, task, type, message });
  } catch (error) {
    console.log("Could not create notification:", error.message);
  }
}

module.exports = createNotification;
