
const mongoose = require("mongoose");

const projectSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      default: "",
      maxlength: 1000,
    },

    language: {
      type: String,
      required: true,
      trim: true,
    },

    code: {
      type: String,
      default: "",
    },

    status: {
      type: String,
      enum: ["In progress", "Completed", "Archived"],
      default: "In progress",
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Project", projectSchema);
