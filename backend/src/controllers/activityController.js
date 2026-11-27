const Activity = require("../models/Activity");
const Notification = require("../models/Notification");
const Project = require("../models/Project");
const mongoose = require("mongoose");

// ==========================================
// CREATE ACTIVITY + AUTOMATIC NOTIFICATION
// ==========================================
const createActivity = async (req, res) => {
  try {
    const { action, title, description, project, details } = req.body;

    if (!action || !title) {
      return res.status(400).json({
        success: false,
        message: "Action and title are required.",
      });
    }

    const allowedActions = [
      "code_generated",
      "bug_fixed",
      "code_explained",
      "code_optimized",
      "code_reviewed",
    ];

    if (!allowedActions.includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Invalid activity type.",
      });
    }

    let associatedProject = null;

    if (project) {
      if (!mongoose.isValidObjectId(project)) {
        return res.status(400).json({
          success: false,
          message: "Invalid project.",
        });
      }

      const ownedProject = await Project.findOne({
        _id: project,
        user: req.userId,
      }).select("_id");

      if (!ownedProject) {
        return res.status(404).json({
          success: false,
          message: "Project not found.",
        });
      }

      associatedProject = ownedProject._id;
    }

    if (details !== undefined) {
      if (
        action !== "code_explained" ||
        !details ||
        typeof details !== "object" ||
        Array.isArray(details)
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid activity details.",
        });
      }

      if (Buffer.byteLength(JSON.stringify(details), "utf8") > 1024 * 1024) {
        return res.status(400).json({
          success: false,
          message: "Activity details are too large to save.",
        });
      }
    }

    // Save activity in MongoDB
    const activity = await Activity.create({
      user: req.userId,
      action,
      title,
      description: description || "",
      project: associatedProject,
      ...(details !== undefined && { details }),
    });

    // Notification details for each coding tool
    const notificationDetails = {
      code_generated: {
        title: "Code Generated Successfully",
        message: "Your code generation task has been completed.",
      },

      bug_fixed: {
        title: "Bug Fixed Successfully",
        message: "Your debugging task has been completed.",
      },

      code_explained: {
        title: "Code Explanation Completed",
        message: "Your code explanation is ready.",
      },

      code_optimized: {
        title: "Code Optimized Successfully",
        message: "Your code optimization task has been completed.",
      },

      code_reviewed: {
        title: "Code Review Completed",
        message: "Your code review is ready.",
      },
    };

    // Create notification separately
    // Notification failure will not affect activity creation
    try {
      const notificationInfo = notificationDetails[action];

      await Notification.create({
        user: req.userId,
        title: notificationInfo.title,
        message: notificationInfo.message,
        type: action,
        link: "/history",
      });
    } catch (notificationError) {
      console.error(
        "Notification creation error:",
        notificationError
      );
    }

    return res.status(201).json({
      success: true,
      message: "Activity recorded successfully.",
      activity,
    });
  } catch (error) {
    console.error("Create activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to record activity.",
    });
  }
};

// ==========================================
// GET USER ACTIVITIES WITH PAGINATION
// ==========================================
const getActivities = async (req, res) => {
  try {
    // PAGINATION PARAMETERS

    const page = Math.max(
      1,
      parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
      50,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const skip = (page - 1) * limit;

    // FILTER PARAMETERS

    const {
      search = "",
      action = "All",
      date = "All",
    } = req.query;

    // BASE USER FILTER

    const query = {
      user: req.userId,
    };

    // TOOL FILTER

    const allowedActions = [
      "code_generated",
      "bug_fixed",
      "code_explained",
      "code_optimized",
      "code_reviewed",
    ];

    if (action !== "All") {
      if (!allowedActions.includes(action)) {
        return res.status(400).json({
          success: false,
          message: "Invalid activity filter.",
        });
      }

      query.action = action;
    }

    // SEARCH FILTER

    if (search.trim()) {
      const escapedSearch = search.trim().replace(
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
          description: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
        {
          action: {
            $regex: escapedSearch,
            $options: "i",
          },
        },
      ];
    }

    // DATE FILTER

    const now = new Date();

    if (date === "Today") {
      const todayStart = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate()
      );

      query.createdAt = {
        $gte: todayStart,
        $lte: now,
      };
    } else if (date === "7days") {
      const sevenDaysAgo = new Date(
        now.getTime() - 7 * 24 * 60 * 60 * 1000
      );

      query.createdAt = {
        $gte: sevenDaysAgo,
        $lte: now,
      };
    } else if (date === "30days") {
      const thirtyDaysAgo = new Date(
        now.getTime() - 30 * 24 * 60 * 60 * 1000
      );

      query.createdAt = {
        $gte: thirtyDaysAgo,
        $lte: now,
      };
    } else if (date !== "All") {
      return res.status(400).json({
        success: false,
        message: "Invalid date filter.",
      });
    }

    // TOTAL MATCHING ACTIVITIES

    const totalActivities = await Activity.countDocuments(query);

    // TOTAL PAGES

    const totalPages = Math.ceil(totalActivities / limit);

    // FETCH CURRENT PAGE

    const activities = await Activity.find(query)
      .sort({ createdAt: -1, _id: -1 })
      .skip(skip)
      .limit(limit)
      .populate("project", "name");

    // RESPONSE

    return res.status(200).json({
      success: true,
      activities,

      pagination: {
        currentPage: page,
        totalPages,
        totalActivities,
        limit,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
    });
  } catch (error) {
    console.error("Get activities error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch activities.",
    });
  }
};

// ==========================================
// GET ACTIVITY STATISTICS
// ==========================================
const getActivityStats = async (req, res) => {
  try {
    const userId = new mongoose.Types.ObjectId(req.userId);

    const results = await Activity.aggregate([
      {
        $match: {
          user: userId,
        },
      },
      {
        $group: {
          _id: "$action",
          count: {
            $sum: 1,
          },
        },
      },
    ]);

    const stats = {
      codeGenerated: 0,
      bugsFixed: 0,
      codeExplained: 0,
      codeOptimized: 0,
      codeReviewed: 0,
    };

    results.forEach((item) => {
      if (item._id === "code_generated") {
        stats.codeGenerated = item.count;
      }

      if (item._id === "bug_fixed") {
        stats.bugsFixed = item.count;
      }

      if (item._id === "code_explained") {
        stats.codeExplained = item.count;
      }

      if (item._id === "code_optimized") {
        stats.codeOptimized = item.count;
      }

      if (item._id === "code_reviewed") {
        stats.codeReviewed = item.count;
      }
    });

    return res.status(200).json({
      success: true,
      stats,
    });
  } catch (error) {
    console.error("Activity statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch activity statistics.",
    });
  }
};

// ==========================================
// DELETE ONE ACTIVITY
// ==========================================
const deleteActivity = async (req, res) => {
  try {
    const activity = await Activity.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!activity) {
      return res.status(404).json({
        success: false,
        message: "Activity not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Activity deleted successfully.",
    });
  } catch (error) {
    console.error("Delete activity error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to delete activity.",
    });
  }
};

// ==========================================
// CLEAR ALL ACTIVITIES
// ==========================================
const clearActivities = async (req, res) => {
  try {
    await Activity.deleteMany({
      user: req.userId,
    });

    return res.status(200).json({
      success: true,
      message: "Activity history cleared successfully.",
    });
  } catch (error) {
    console.error("Clear activity history error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to clear activity history.",
    });
  }
};

// ==========================================
// EXPORT ALL CONTROLLERS
// ==========================================
module.exports = {
  createActivity,
  getActivities,
  getActivityStats,
  deleteActivity,
  clearActivities,
};  