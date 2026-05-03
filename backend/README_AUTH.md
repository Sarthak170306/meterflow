# Node.js Authentication System - API Documentation

This guide provides instructions on how to run the server and test the authentication APIs.

## 🛠️ Setup & Running

### 1. Prerequisites
- Node.js installed
- MongoDB URI (already configured in `.env`)
- Dependencies: `express`, `mongoose`, `jsonwebtoken`, `bcryptjs`, `dotenv`, `cors`

### 2. Install Dependencies
If you haven't already, run:
```bash
npm install
```

### 3. Start the Server
- **Development mode** (with nodemon):
  ```bash
  npm run dev
  ```
- **Production mode**:
  ```bash
  npm start
  ```

---

## 🚀 API Endpoints

### 1. User Signup
Registers a new user and returns a JWT token.

- **URL:** `POST /api/signup`
- **Body (JSON):**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

### 2. User Login
Authenticates user and returns a JWT token.

- **URL:** `POST /api/login`
- **Body (JSON):**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

### 3. User Profile (Protected)
Retrieves the logged-in user's details. Requires a valid JWT token.

- **URL:** `GET /api/profile`
- **Headers:** 
  - `Authorization: Bearer <YOUR_JWT_TOKEN>`

---

## 🧪 Testing with Hoppscotch/Postman

1. **Signup**: Use the `POST /api/signup` endpoint with the sample body. Copy the `token` from the response.
2. **Profile**: Use the `GET /api/profile` endpoint. In the **Auth** tab, select **Bearer Token** and paste the token you copied.
3. **Login**: Use the `POST /api/login` endpoint to verify existing credentials and get a new token.

## 📁 Project Structure Recap
- `server.js`: Entry point.
- `src/app.js`: Express app configuration & route mounting.
- `src/models/User.js`: Mongoose User schema with auto-hashing.
- `src/controllers/authController.js`: Logic for signup, login, and profile.
- `src/routes/authRoutes.js`: Route definitions.
- `src/middleware/authMiddleware.js`: JWT protection middleware.
