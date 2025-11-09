const express = require("express");
const router = express.Router();
const Device = require("../models/Device");
const Application = require("../models/Application");

// ✅ New route: Get all applications
router.get("/", async (req, res) => {
  try {
    const apps = await Application.find().sort({ createdAt: -1 });

    if (!apps.length) {
      return res.status(200).json({ message: "You don't have any application yet!" });
    }

    res.json(apps);
  } catch (error) {
    res.status(500).json({ message: "Error fetching applications", error: error.message });
  }
});

// Get all devices for a specific application
router.get("/:applicationId", async (req, res) => {
  try {
    const { applicationId } = req.params;

    // Verify the application exists
    const app = await Application.findById(applicationId);
    if (!app) {
      return res.status(404).json({ message: "Application not found" });
    }

    // Fetch all devices linked to that application
    const devices = await Device.find({ applicationId }).sort({ createdAt: -1 });
    res.json(devices);
  } catch (error) {
    res.status(500).json({ message: "Error fetching devices", error: error.message });
  }
});

// Create a new device for an application
router.post("/:applicationId", async (req, res) => {
  try {
    const { applicationId } = req.params;
    const app = await Application.findById(applicationId);
    if (!app) {
      return res.status(404).json({ message: "Application not found" });
    }

    const newDevice = new Device({
      ...req.body,
      applicationId,
    });

    await newDevice.save();
    res.status(201).json(newDevice);
  } catch (error) {
    res.status(400).json({ message: "Error creating device", error: error.message });
  }
});

// Update a device
router.put("/:deviceId", async (req, res) => {
  try {
    const { deviceId } = req.params;
    const updatedDevice = await Device.findByIdAndUpdate(deviceId, req.body, {
      new: true,
      runValidators: true,
    });

    if (!updatedDevice) {
      return res.status(404).json({ message: "Device not found" });
    }

    res.json(updatedDevice);
  } catch (error) {
    res.status(400).json({ message: "Error updating device", error: error.message });
  }
});

// Delete a device
router.delete("/:deviceId", async (req, res) => {
  try {
    const { deviceId } = req.params;
    const deletedDevice = await Device.findByIdAndDelete(deviceId);
    if (!deletedDevice) {
      return res.status(404).json({ message: "Device not found" });
    }
    res.json({ message: "Device deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting device", error: error.message });
  }
});

module.exports = router;
