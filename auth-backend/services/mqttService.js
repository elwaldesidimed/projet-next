const mqtt = require("mqtt")
const Device = require("../models/Device")
const SensorData = require("../models/SensorData")

class MQTTService {
  constructor() {
    this.client = null
    this.isConnected = false
    this.subscribedTopics = new Set()
    this.socketService = null
  }

  // Set socket service reference for real-time updates
  setSocketService(socketService) {
    this.socketService = socketService
  }

  // Initialize MQTT connection
  async connect() {
    try {
      const options = {
        host: process.env.MQTT_HOST || "localhost",
        port: process.env.MQTT_PORT || 1883,
        username: process.env.MQTT_USERNAME || "",
        password: process.env.MQTT_PASSWORD || "",
        clientId: `backend_${Math.random().toString(16).substr(2, 8)}`,
        clean: true,
        reconnectPeriod: 5000,
        connectTimeout: 30000,
      }

      this.client = mqtt.connect(options)

      this.client.on("connect", () => {
        console.log("✅ Connected to MQTT broker")
        this.isConnected = true
        this.subscribeToDeviceTopics()
      })

      this.client.on("error", (error) => {
        console.error("❌ MQTT connection error:", error)
        this.isConnected = false
      })

      this.client.on("offline", () => {
        console.log("📴 MQTT client offline")
        this.isConnected = false
      })

      this.client.on("reconnect", () => {
        console.log("🔄 Reconnecting to MQTT broker...")
      })

      this.client.on("message", this.handleMessage.bind(this))
    } catch (error) {
      console.error("❌ Failed to connect to MQTT broker:", error)
    }
  }

  // Subscribe to all active device topics
  async subscribeToDeviceTopics() {
    try {
      const devices = await Device.find({ isActive: true }).select("mqttTopic")

      for (const device of devices) {
        if (device.mqttTopic && !this.subscribedTopics.has(device.mqttTopic)) {
          this.client.subscribe(device.mqttTopic, (err) => {
            if (err) {
              console.error(`❌ Failed to subscribe to topic ${device.mqttTopic}:`, err)
            } else {
              console.log(`📡 Subscribed to topic: ${device.mqttTopic}`)
              this.subscribedTopics.add(device.mqttTopic)
            }
          })
        }
      }
    } catch (error) {
      console.error("❌ Error subscribing to device topics:", error)
    }
  }

  // Subscribe to a specific topic
  subscribeToTopic(topic) {
    if (this.client && this.isConnected && !this.subscribedTopics.has(topic)) {
      this.client.subscribe(topic, (err) => {
        if (err) {
          console.error(`❌ Failed to subscribe to topic ${topic}:`, err)
        } else {
          console.log(`📡 Subscribed to new topic: ${topic}`)
          this.subscribedTopics.add(topic)
        }
      })
    }
  }

  // Handle incoming MQTT messages
  async handleMessage(topic, message) {
    try {
      console.log(`📨 Received message on topic ${topic}:`, message.toString())

      // Find the device by MQTT topic
      const device = await Device.findOne({ mqttTopic: topic, isActive: true })

      if (!device) {
        console.warn(`⚠️ No active device found for topic: ${topic}`)
        return
      }

      // Parse the message
      let parsedData
      try {
        parsedData = JSON.parse(message.toString())
      } catch (parseError) {
        // If not JSON, treat as plain text/number
        const messageStr = message.toString().trim()
        parsedData = isNaN(messageStr) ? messageStr : Number.parseFloat(messageStr)
      }

      // Create sensor data entry
      const sensorData = new SensorData({
        deviceId: device._id,
        value: parsedData,
        timestamp: new Date(),
        quality: "good",
        metadata: {
          topic: topic,
          rawMessage: message.toString(),
        },
      })

      await sensorData.save()

      // Update device last seen
      device.lastSeen = new Date()
      await device.save()

      if (this.socketService) {
        this.socketService.emitSensorData(device._id.toString(), {
          value: parsedData,
          timestamp: sensorData.timestamp,
          quality: sensorData.quality,
          deviceName: device.name,
          deviceType: device.deviceType,
          unit: device.unit,
        })

        // Emit device status update
        this.socketService.emitDeviceStatus(device._id.toString(), {
          isOnline: true,
          lastSeen: device.lastSeen,
        })
      }

      console.log(`💾 Saved sensor data for device: ${device.name}`)
    } catch (error) {
      console.error("❌ Error handling MQTT message:", error)
    }
  }

  // Publish a message to a topic
  publish(topic, message) {
    if (this.client && this.isConnected) {
      this.client.publish(topic, JSON.stringify(message), (err) => {
        if (err) {
          console.error(`❌ Failed to publish to topic ${topic}:`, err)
        } else {
          console.log(`📤 Published message to topic: ${topic}`)
        }
      })
    } else {
      console.warn("⚠️ MQTT client not connected, cannot publish message")
    }
  }

  // Disconnect from MQTT broker
  disconnect() {
    if (this.client) {
      this.client.end()
      this.isConnected = false
      this.subscribedTopics.clear()
      console.log("🔌 Disconnected from MQTT broker")
    }
  }

  // Get connection status
  getStatus() {
    return {
      connected: this.isConnected,
      subscribedTopics: Array.from(this.subscribedTopics),
    }
  }
}

// Create singleton instance
const mqttService = new MQTTService()

module.exports = mqttService
