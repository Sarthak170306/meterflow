<div align="center">
  <h1>🚀 MeterFlow</h1>
  <p><b>Enterprise-Grade SaaS API Gateway & Billing Platform</b></p>
</div>

<br />

MeterFlow is a modern, usage-based API Gateway platform designed for developers and businesses to securely register, manage, and monetize APIs. It features a stunning, premium glassmorphism dashboard, real-time usage analytics, secure API key management, and an automated billing system.

---

## ✨ Key Features

- **🔐 Secure Authentication & Authorization**: Robust JWT-based authentication with protected routes.
- **🔑 Advanced API Key Management**: Generate, rotate, and securely manage API keys. Keys are **SHA-256 hashed** in the database with a highly secure "reveal-once" generation mechanism.
- **📈 Real-Time Analytics Dashboard**: Interactive charts and data visualizations (using Recharts) for tracking API traffic, error rates, and latency.
- **💳 Usage-Based Billing Engine**: Automatically calculates costs based on API usage metrics and generates simulated invoices and payments.
- **🛡️ API Gateway Routing & Rate Limiting**: Centralized management of incoming API requests to prevent abuse and ensure high availability.
- **🧪 API Playground**: A built-in, fully functional testing environment to execute live API calls directly from the browser.
- **🎨 Premium Glassmorphism UI**: Beautiful, highly responsive user interface crafted with React and Tailwind CSS, featuring smooth micro-animations.

---

## 🛠️ Technology Stack

### **Frontend**
- **Framework:** React.js (bootstrapped with Vite)
- **Styling:** Tailwind CSS (Custom Glassmorphism UI)
- **Data Visualization:** Recharts
- **Icons:** Lucide React
- **Routing:** React Router DOM

### **Backend**
- **Runtime:** Node.js
- **Framework:** Express.js
- **Database:** MongoDB with Mongoose ODM
- **Security:** bcryptjs, crypto, JSON Web Tokens (JWT)
- **Architecture:** MVC (Model-View-Controller) Pattern

---

## 🚀 Getting Started

Follow these steps to run the project on your local machine.

### Prerequisites
- Node.js (v16+)
- MongoDB (Local instance or MongoDB Atlas cluster)
- Git

### 1. Clone the Repository
```bash
git clone https://github.com/Sarthak170306/meterflow.git
cd meterflow
```

### 2. Backend Configuration
Navigate to the backend directory and install dependencies:
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory and add your environment variables:
```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRES_IN=30d
NODE_ENV=development
```

Start the backend server:
```bash
npm run dev
```

### 3. Frontend Configuration
Open a new terminal, navigate to the frontend directory, and install dependencies:
```bash
cd frontend
npm install
```

Create a `.env` file in the `frontend` directory:
```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend application:
```bash
npm run dev
```

---

## 📸 Platform Highlights

*(Ensure to upload your screenshots to the repository and link them here for the best presentation)*

- **Platform Dashboard:** View real-time API metrics and health status.
- **API Management:** Create APIs, manage endpoints, and rotate access keys securely.
- **Billing Portal:** Review monthly usage, view invoices, and process simulated payments.
- **Live Playground:** Test endpoints instantly without third-party tools like Postman.

---

<div align="center">
  <i>Developed with ❤️ by Sarthak Sharma for Internship Submission.</i>
</div>
