const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createNotification,
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  deleteAllNotifications,
} = require("../controllers/notificationController");

router.use(authMiddleware);

// Get unread count
router.get("/unread-count", getUnreadCount);

// Mark all notifications as read
router.patch("/read-all", markAllNotificationsRead);

// Delete all notifications
router.delete("/clear", deleteAllNotifications);

// Get all notifications
router.get("/", getNotifications);

// Create notification
router.post("/", createNotification);

// Mark one notification as read
router.patch("/:id/read", markNotificationRead);

// Delete one notification
router.delete("/:id", deleteNotification);

module.exports = router;
    