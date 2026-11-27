
const Project = require("../models/Project");

// ==========================================
// CREATE PROJECT
// ==========================================
const createProject = async (req, res) => {
  try {
    const { name, description, language, code, status } = req.body;

    if (!name || !language) {
      return res.status(400).json({
        success: false,
        message: "Project name and language are required.",
      });
    }

    const project = await Project.create({
      user: req.userId,
      name,
      description: description || "",
      language,
      code: code || "",
      status: status || "In progress",
    });

    return res.status(201).json({
      success: true,
      message: "Project created successfully.",
      project,
    });
  } catch (error) {
    console.error("Create project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to create project.",
    });
  }
};

// ==========================================
// GET ALL PROJECTS
// ==========================================
const getProjects = async (req, res) => {
  try {
    const projects = await Project.find({
      user: req.userId,
    }).sort({ updatedAt: -1 });

    return res.status(200).json({
      success: true,
      count: projects.length,
      projects,
    });
  } catch (error) {
    console.error("Get projects error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch projects.",
    });
  }
};

// ==========================================
// GET SINGLE PROJECT
// ==========================================
const getProjectById = async (req, res) => {
  try {
    const project = await Project.findOne({
      _id: req.params.id,
      user: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      project,
    });
  } catch (error) {
    console.error("Get project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch project.",
    });
  }
};

// ==========================================
// UPDATE PROJECT
// ==========================================
const updateProject = async (req, res) => {
  try {
    const { name, description, language, code, status } = req.body;

    const project = await Project.findOneAndUpdate(
      {
        _id: req.params.id,
        user: req.userId,
      },
      {
        $set: {
          ...(name !== undefined && { name }),
          ...(description !== undefined && { description }),
          ...(language !== undefined && { language }),
          ...(code !== undefined && { code }),
          ...(status !== undefined && { status }),
        },
      },
      {
        new: true,
        runValidators: true,
      }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project updated successfully.",
      project,
    });
  } catch (error) {
    console.error("Update project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to update project.",
    });
  }
};

// ==========================================
// DELETE PROJECT
// ==========================================
const deleteProject = async (req, res) => {
  try {
    const project = await Project.findOneAndDelete({
      _id: req.params.id,
      user: req.userId,
    });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found.",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Project deleted successfully.",
    });
  } catch (error) {
    console.error("Delete project error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to delete project.",
    });
  }
};

// ==========================================
// GET DASHBOARD STATISTICS
// ==========================================
const getDashboardStats = async (req, res) => {
  try {
    const userId = req.userId;

    const [
      totalProjects,
      completedProjects,
      inProgressProjects,
      recentProjects,
    ] = await Promise.all([
      Project.countDocuments({
        user: userId,
      }),

      Project.countDocuments({
        user: userId,
        status: "Completed",
      }),

      Project.countDocuments({
        user: userId,
        status: "In progress",
      }),

      Project.find({
        user: userId,
      })
        .sort({ updatedAt: -1 })
        .limit(5)
        .select("name language status updatedAt"),
    ]);

    return res.status(200).json({
      success: true,

      stats: {
        totalProjects,
        completedProjects,
        inProgressProjects,
      },

      recentProjects,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to load dashboard statistics.",
    });
  }
};

// ==========================================
// EXPORT ALL CONTROLLERS
// ==========================================
module.exports = {
  createProject,
  getProjects,
  getProjectById,
  updateProject,
  deleteProject,
  getDashboardStats,
};
