const Notification = require('../models/Notification');

async function createNotification({ recipient, type, title, message, link = '' }) {
  try {
    if (!recipient) return null;
    return await Notification.create({
      recipient,
      type,
      title,
      message,
      link,
    });
  } catch (err) {
    console.error('Notification creation error:', err.message);
    return null;
  }
}

module.exports = { createNotification };
