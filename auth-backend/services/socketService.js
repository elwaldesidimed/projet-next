const { Server } = require("socket.io")
const jwt = require("jsonwebtoken")
const User = require("../models/User")

class SocketService {
  constructor() {
    this.io = null
    this.connectedUsers = new Map() // userId -> socket.id
  }

  // Initialize Socket.IO server
  initialize(server) {
    this.io = new Server(server, {
      cors: {
        origin: process.env.CLIENT_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
    })

    // Authentication middleware for Socket.IO
    this.io.use(async (socket, next) => {
      try {
        const token = socket.handshake.auth.token

        if (!token) {
          return next(new Error("Authentication error: No token provided"))
        }

        const decoded = jwt.verify(token, process.env.JWT_SECRET)
        const user = await User.findById(decoded.userId)

        if (!user || !user.isActive) {
          return next(new Error("Authentication error: Invalid user"))
        }

        socket.userId = user._id.toString()
        socket.user = user
        next()
      } catch (error) {
        next(new Error("Authentication error: Invalid token"))
      }
    })

    // Handle connections
    this.io.on("connection", (socket) => {
      console.log(`User ${socket.user.fullName} connected (${socket.id})`)

      // Store user connection
      this.connectedUsers.set(socket.userId, socket.id)

      // Join user to their personal room
      socket.join(`user_${socket.userId}`)

      // Handle joining application rooms
      socket.on("join_application", (applicationId) => {
        socket.join(`app_${applicationId}`)
        console.log(`User ${socket.user.fullName} joined application room: ${applicationId}`)
      })

      // Handle leaving application rooms
      socket.on("leave_application", (applicationId) => {
        socket.leave(`app_${applicationId}`)
        console.log(`User ${socket.user.fullName} left application room: ${applicationId}`)
      })

      // Handle joining device rooms for real-time sensor data
      socket.on("join_device", (deviceId) => {
        socket.join(`device_${deviceId}`)
        console.log(`User ${socket.user.fullName} joined device room: ${deviceId}`)
      })

      // Handle leaving device rooms
      socket.on("leave_device", (deviceId) => {
        socket.leave(`device_${deviceId}`)
        console.log(`User ${socket.user.fullName} left device room: ${deviceId}`)
      })

      // Handle disconnection
      socket.on("disconnect", () => {
        console.log(`User ${socket.user.fullName} disconnected (${socket.id})`)
        this.connectedUsers.delete(socket.userId)
      })
    })

    console.log("Socket.IO server initialized")
  }

  // Emit real-time sensor data to device subscribers
  emitSensorData(deviceId, sensorData) {
    if (this.io) {
      this.io.to(`device_${deviceId}`).emit("sensor_data", {
        deviceId,
        data: sensorData,
        timestamp: new Date(),
      })
    }
  }

  // Emit device status updates
  emitDeviceStatus(deviceId, status) {
    if (this.io) {
      this.io.to(`device_${deviceId}`).emit("device_status", {
        deviceId,
        status,
        timestamp: new Date(),
      })
    }
  }

  // Emit application updates to users
  emitApplicationUpdate(userId, applicationData) {
    if (this.io) {
      this.io.to(`user_${userId}`).emit("application_update", {
        application: applicationData,
        timestamp: new Date(),
      })
    }
  }

  // Emit device updates to application subscribers
  emitDeviceUpdate(applicationId, deviceData) {
    if (this.io) {
      this.io.to(`app_${applicationId}`).emit("device_update", {
        device: deviceData,
        timestamp: new Date(),
      })
    }
  }

  // Get connected users count
  getConnectedUsersCount() {
    return this.connectedUsers.size
  }

  // Check if user is connected
  isUserConnected(userId) {
    return this.connectedUsers.has(userId)
  }

  // Get Socket.IO instance
  getIO() {
    return this.io
  }
}

// Create singleton instance
const socketService = new SocketService()

module.exports = socketService
