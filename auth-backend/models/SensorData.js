const mongoose = require("mongoose")

const sensorDataSchema = new mongoose.Schema(
  {
    deviceId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: [true, "Device ID is required"],
    },
    value: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, "Sensor value is required"],
    },
    timestamp: {
      type: Date,
      default: Date.now,
      required: true,
    },
    quality: {
      type: String,
      enum: {
        values: ["good", "poor", "bad"],
        message: "Quality must be one of: good, poor, bad",
      },
      default: "good",
    },
    metadata: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
  },
  {
    timestamps: true,
  },
)

// Index for faster queries and data retrieval
sensorDataSchema.index({ deviceId: 1, timestamp: -1 })
sensorDataSchema.index({ timestamp: -1 })

// TTL index to automatically delete old data after 90 days
sensorDataSchema.index({ createdAt: 1 }, { expireAfterSeconds: 7776000 })

module.exports = mongoose.model("SensorData", sensorDataSchema)
