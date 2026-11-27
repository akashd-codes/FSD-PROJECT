
const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");

const {
  createActivity,
  getActivities,
  getActivityStats,
  deleteActivity,
  clearActivities,
} = require("../controllers/activityController");

router.use(authMiddleware);

router.post("/", createActivity);

router.get("/", getActivities);

router.get("/stats", getActivityStats);

// Delete all activities - keep before /:id
router.delete("/clear", clearActivities);

// Delete one activity
router.delete("/:id", deleteActivity);

module.exports = router;
