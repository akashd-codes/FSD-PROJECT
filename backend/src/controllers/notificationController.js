
const Notification = require("../models/Notification");

// ==========================================
// CREATE NOTIFICATION
// ==========================================

const createNotification = async (req, res) => {
  try {
    const { title, message, type, link } = req.body;

    const allowedTypes = [
      "code_generated",
      "bug_fixed",
      "code_explained",
      "code_optimized",
      "code_reviewed",
      "system",
    ];

    if (!title || !message || !type) {
      return res.status(400).json({
        success: false,
        message: "Title, message and type are required.",
      });
    }

    if (
      typeof title !== "string" ||
      typeof message !== "string" ||
      title.trim().length === 0 ||
      message.trim().length === 0
    ) {
      return res.status(400).json({
        success: false,
        message: "Title and message must be valid text.",
      });
    }

    if (title.length > 150 || message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: "Title or message exceeds the allowed length.",
      });
    }

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification type.",
      });
    }

    if (link !== undefined && typeof link !== "string") {
      return res.status(400).json({
        success: false,
        message: "Notification link must be text.",
      });
    }

    const notification = await Notification.create({
      user: req.userId,
      title: title.trim(),
      message: message.trim(),
      type,
      link: link ? link.trim() : "",
    });

    return res.status(201).json({
      success: true,
      message: "Notification created successfully.",
      notification,
    });
  } catch (error) {
    console.error("Create notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create notification.",
    });
  }
};

// ==========================================
// GET NOTIFICATIONS
// WITH SERVER-SIDE SEARCH AND FILTERS
// ==========================================

const getNotifications = async (req, res) => {
  try {
    // PAGINATION PARAMETERS

    const page = Math.max(
      1,
      Number.parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(
        1,
        Number.parseInt(req.query.limit, 10) || 10
      )
    );

    const skip = (page - 1) * limit;

    // FILTER PARAMETERS

    const search =
      typeof req.query.search === "string"
        ? req.query.search.trim()
        : "";

    const status = req.query.status || "All";
    const type = req.query.type || "All";

    // ALLOWED NOTIFICATION TYPES

    const allowedTypes = [
      "code_generated",
      "bug_fixed",
      "code_explained",
      "code_optimized",
      "code_reviewed",
      "system",
    ];

    // VALIDATE STATUS FILTER

    if (!["All", "Unread", "Read"].includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification status filter.",
      });
    }

    // VALIDATE TYPE FILTER

    if (type !== "All" && !allowedTypes.includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification type filter.",
      });
    }

    // BASE QUERY
    // USERS CAN ONLY ACCESS THEIR OWN NOTIFICATIONS

    const query = {
      user: req.userId,
    };

    // READ / UNREAD FILTER

    if (status === "Unread") {
      query.isRead = false;
    } else if (status === "Read") {
      query.isRead = true;
    }

    // NOTIFICATION TYPE FILTER

    if (type !== "All") {
      query.type = type;
    }

    // SEARCH FILTER
    // SEARCHES TITLE, MESSAGE AND TYPE

    if (search) {
      const escapedSearch = search.replace(
        /[.*+?^${}()|[\]\\]/g,
        "\\$&"
      );

      query.$or = [
        {
          title: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          message: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          type: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    // FETCH NOTIFICATIONS AND GLOBAL COUNTS

    const [
      notifications,
      filteredTotal,
      totalCount,
      unreadCount,
    ] = await Promise.all([
      Notification.find(query)
        .sort({ createdAt: -1, _id: -1 })
        .skip(skip)
        .limit(limit),

      Notification.countDocuments(query),

      Notification.countDocuments({
        user: req.userId,
      }),

      Notification.countDocuments({
        user: req.userId,
        isRead: false,
      }),
    ]);

    // GLOBAL READ COUNT

    const readCount = Math.max(
      0,
      totalCount - unreadCount
    );

    // TOTAL FILTERED PAGES

    const totalPages = Math.ceil(
      filteredTotal / limit
    );

    // RESPONSE

    return res.status(200).json({
      success: true,

      notifications,

      // Global unread count for dashboard bell
      unreadCount,

      // Global notification statistics
      stats: {
        totalNotifications: totalCount,
        unreadCount,
        readCount,
      },

      // Pagination for filtered results
      pagination: {
        currentPage: page,
        totalPages,
        totalNotifications: filteredTotal,
        limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notifications.",
    });
  }
};

// ==========================================
// GET UNREAD NOTIFICATION COUNT
// ==========================================

const getUnreadCount = async (req, res) => {
  try {
    const unreadCount = await Notification.countDocuments({
      user: req.userId,
      isRead: false,
    });

    return res.status(200).json({
      success: true,
      unreadCount,
    });
  } catch (error) {
    console.error("Get unread count error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to get unread notification count.",
    });
  }
};

// ==========================================
// MARK ONE NOTIFICATION AS READ
// ==========================================

const markNotificationRead = async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        $set: {
          isRead: true,
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification marked as read.",
      notification,
    });
  } catch (error) {
    console.error("Mark notification read error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update notification.",
    });
  }
};

// ==========================================
// MARK ALL NOTIFICATIONS AS READ
// ==========================================

const markAllNotificationsRead = async (req, res) => {
  try {
    const result = await Notification.updateMany(
      {
        user: req.userId,
        isRead: false,
      },
      {
        $set: {
          isRead: true,
        },
      }
    );

    return res.status(200).json({
      success: true,
      message: "All notifications marked as read.",
      modifiedCount: result.modifiedCount,
    });
  } catch (error) {
    console.error("Mark all notifications read error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to mark notifications as read.",
    });
  }
};

// ==========================================
// DELETE ONE NOTIFICATION
// ==========================================

const deleteNotification = async (req, res) => {
  try {
    if (!req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({
        success: false,
        message: "Invalid notification ID.",
      });
    }

    const notification = await Notification.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!notification) {
      return res.status(404).json({
        success: false,
        message: "Notification not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Notification deleted successfully.",
    });
  } catch (error) {
    console.error("Delete notification error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete notification.",
    });
  }
};

// ==========================================
// DELETE ALL NOTIFICATIONS
// ==========================================

const deleteAllNotifications = async (req, res) => {
  try {
    const result = await Notification.deleteMany({
      user: req.userId,
    });

    return res.status(200).json({
      success: true,
      message: "All notifications deleted successfully.",
      deletedCount: result.deletedCount,
    });
  } catch (error) {
    console.error("Delete all notifications error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete notifications.",
    });
  }
};

// ==========================================
// EXPORT ALL CONTROLLERS
// ==========================================

module.exports = {
  createNotification,
  getNotifications,
  getUnreadCount,
  markNotificationRead,
  markAllNotificationsRead,
  deleteNotification,
  deleteAllNotifications,
};
    