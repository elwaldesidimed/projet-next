const mongoose = require("mongoose")

const applicationSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Application name is required"],
      trim: true,
      minlength: [2, "Application name must be at least 2 characters long"],
      maxlength: [100, "Application name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, "Description cannot exceed 500 characters"],
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: [true, "User ID is required"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
)

// Index for faster queries
applicationSchema.index({ userId: 1 })
applicationSchema.index({ userId: 1, name: 1 })

module.exports = mongoose.model("Application", applicationSchema)
