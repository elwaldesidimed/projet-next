const mongoose = require("mongoose")

const deviceSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Device name is required"],
      trim: true,
      minlength: [2, "Device name must be at least 2 characters long"],
      maxlength: [100, "Device name cannot exceed 100 characters"],
    },
    deviceId: {
      type: String,
      required: [true, "Device ID is required"],
      unique: true,
      trim: true,
      uppercase: true,
    },
    deviceType: {
      type: String,
      required: [true, "Device type is required"],
      enum: {
        values: ["temperature", "humidity", "pressure", "light", "motion", "gas", "other"],
        message: "Device type must be one of: temperature, humidity, pressure, light, motion, gas, other",
      },
    },
    applicationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Application",
      required: [true, "Application ID is required"],
    },
    mqttTopic: {
      type: String,
      required: [true, "MQTT topic is required"],
      trim: true,
    },
    unit: {
      type: String,
      trim: true,
      maxlength: [20, "Unit cannot exceed 20 characters"],
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastSeen: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  },
)

// Index for faster queries
deviceSchema.index({ applicationId: 1 })
deviceSchema.index({ deviceId: 1 })
deviceSchema.index({ mqttTopic: 1 })

module.exports = mongoose.model("Device", deviceSchema)
