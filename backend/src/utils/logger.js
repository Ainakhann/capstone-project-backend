const Activity = require('../models/Activity');
const Notification = require('../models/Notification');

exports.logActivity = async ({ workspace, user, action, details = '', project = null, task = null }) => {
  try {
    if (!workspace || !user) return;
    await Activity.create({
      workspace,
      user,
      action,
      details,
      project,
      task,
    });
  } catch (err) {
    console.error('Error logging activity:', err.message);
  }
};

exports.createNotification = async ({ recipient, sender, workspace, title, message, link = '', type = 'GENERAL' }) => {
  try {
    if (!recipient) return;
    // Don't notify the sender themselves
    if (sender && recipient.toString() === sender.toString()) return;

    await Notification.create({
      recipient,
      sender,
      workspace,
      title,
      message,
      link,
      type,
    });
  } catch (err) {
    console.error('Error creating notification:', err.message);
  }
};
