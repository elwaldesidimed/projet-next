const express = require("express")
const jwt = require("jsonwebtoken")
const { body, validationResult } = require("express-validator")
const User = require("../models/User")

const router = express.Router()

// Generate JWT token
const generateToken = (userId) => {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: "7d",
  })
}

// Register Route (matches frontend)
router.post(
  "/register",
  [
    body("fullName")
      .trim()
      .isLength({ min: 2, max: 50 })
      .withMessage("Full name must be between 2 and 50 characters"),
    body("email").isEmail().normalizeEmail().withMessage("Please enter a valid email address"),
    body("password").isLength({ min: 6 }).withMessage("Password must be at least 6 characters long"),
    body("confirmPassword").custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error("Password confirmation does not match")
      }
      return true
    }),
    body("phoneNumber")
      .notEmpty()
      .withMessage("Phone number is required"),
    body("position").isIn(["prof", "etudiant"]).withMessage("Position must be either prof or etudiant"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          alertType: 'validation_error',
          errors: errors.array(),
        })
      }

  const { fullName, email, password, phoneNumber, position } = req.body

      const existingUser = await User.findOne({ email })
      if (existingUser) {
        return res.status(409).json({
          status: 'error',
          alertType: 'duplicate_email',
          message: 'Email already registered',
        })
      }

      const user = new User({
        fullName,
        email,
        password,
        phoneNumber,
        position,
      })

      await user.save()

      res.status(201).json({
        status: 'success',
        message: 'Registration successful! Please login.'
      })
    } catch (error) {
      console.error("Register error:", error)
      res.status(500).json({
        status: 'error',
        message: 'Registration failed. Please try again.'
      })
    }
  },
)

// Login Route (matches frontend)
router.post(
  "/login",
  [
    body("email")
      .isEmail()
      .normalizeEmail()
      .withMessage("Please enter a valid email address"),
    body("password").notEmpty().withMessage("Password is required"),
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req)
      if (!errors.isEmpty()) {
        return res.status(400).json({
          status: 'error',
          alertType: 'validation_error',
          errors: errors.array(),
        })
      }

      const { email, password } = req.body

      const user = await User.findOne({ email }).select("+password")
      if (!user) {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid email or password',
        })
      }

      if (!user.isActive) {
        return res.status(401).json({
          status: 'error',
          message: 'Account is deactivated.',
        })
      }

      const isPasswordValid = await user.comparePassword(password)
      if (!isPasswordValid) {
        return res.status(401).json({
          status: 'error',
          message: 'Invalid email or password',
        })
      }

      const token = generateToken(user._id)
      user.password = undefined

      res.status(200).json({
        status: 'success',
        token,
        user,
      })
    } catch (error) {
      console.error("Login error:", error)
      res.status(500).json({
        status: 'error',
        message: 'Login failed. Please try again.'
      })
    }
  },
)

// Get user profile (protected route example)
router.get("/profile", async (req, res) => {
  try {
    const token = req.header("Authorization")?.replace("Bearer ", "")

    if (!token) {
      return res.status(401).json({
        success: false,
        message: "Access denied. No token provided.",
      })
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    const user = await User.findById(decoded.userId)

    if (!user) {
      return res.status(404).json({
        success: false,
        message: "User not found",
      })
    }

    res.status(200).json({
      success: true,
      data: { user },
    })
  } catch (error) {
    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({
        success: false,
        message: "Invalid token",
      })
    }

    console.error("Profile error:", error)
    res.status(500).json({
      success: false,
      message: "Internal server error",
    })
  }
})

module.exports = router
