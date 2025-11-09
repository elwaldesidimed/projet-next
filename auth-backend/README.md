# Authentication Backend API

A robust Express.js backend with MongoDB for user authentication, supporting both student and professor user types.

## Features

- User registration and login
- Password hashing with bcrypt
- JWT token authentication
- Input validation and sanitization
- MongoDB with Mongoose ODM
- Error handling and logging
- CORS support

## API Endpoints

### Authentication Routes

#### POST /api/auth/signup
Register a new user.

**Request Body:**
\`\`\`json
{
  "fullName": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "confirmPassword": "password123",
  "phoneNumber": "+1234567890",
  "userType": "student"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "...",
      "fullName": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1234567890",
      "userType": "student",
      "isActive": true,
      "createdAt": "...",
      "updatedAt": "..."
    },
    "token": "jwt_token_here"
  }
}
\`\`\`

#### POST /api/auth/signin
Login an existing user.

**Request Body:**
\`\`\`json
{
  "email": "john@example.com",
  "password": "password123"
}
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "_id": "...",
      "fullName": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1234567890",
      "userType": "student",
      "isActive": true,
      "createdAt": "...",
      "updatedAt": "..."
    },
    "token": "jwt_token_here"
  }
}
\`\`\`

#### GET /api/auth/profile
Get user profile (requires authentication).

**Headers:**
\`\`\`
Authorization: Bearer jwt_token_here
\`\`\`

**Response:**
\`\`\`json
{
  "success": true,
  "data": {
    "user": {
      "_id": "...",
      "fullName": "John Doe",
      "email": "john@example.com",
      "phoneNumber": "+1234567890",
      "userType": "student",
      "isActive": true,
      "createdAt": "...",
      "updatedAt": "..."
    }
  }
}
\`\`\`

## Setup Instructions

1. **Install Dependencies:**
   \`\`\`bash
   npm install
   \`\`\`

2. **Environment Variables:**
   Create a `.env` file with:
   \`\`\`
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/auth_db
   JWT_SECRET=your_super_secret_jwt_key_here
   NODE_ENV=development
   \`\`\`

3. **Start MongoDB:**
   Make sure MongoDB is running on your system.

4. **Run the Server:**
   \`\`\`bash
   # Development mode
   npm run dev
   
   # Production mode
   npm start
   \`\`\`

## Frontend Integration

To connect your frontend, make HTTP requests to these endpoints:

\`\`\`javascript
// Sign Up
const signUp = async (userData) => {
  const response = await fetch('http://localhost:5000/api/auth/signup', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(userData)
  });
  return response.json();
};

// Sign In
const signIn = async (credentials) => {
  const response = await fetch('http://localhost:5000/api/auth/signin', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(credentials)
  });
  return response.json();
};

// Get Profile
const getProfile = async (token) => {
  const response = await fetch('http://localhost:5000/api/auth/profile', {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  return response.json();
};
\`\`\`

## Security Features

- Password hashing with bcrypt (cost factor: 12)
- JWT token authentication with 7-day expiration
- Input validation and sanitization
- Email uniqueness enforcement
- User type validation (student/professor only)
- Phone number format validation
- CORS protection
- Error handling without sensitive data exposure
