# MeterFlow – Usage-Based API Billing Platform 🚀

MeterFlow is a full-stack SaaS platform that allows developers to create APIs, generate API keys, track usage (per request), apply rate limiting, and calculate billing based on usage. It simulates real-world systems used by API companies like Stripe Billing, AWS API Gateway, and OpenAI.

## Features
- **Authentication System:** Secure JWT login/signup with Role-based access (Admin, API Owner, Consumer).
- **API Management:** Create custom API gateways, generate, revoke, and rotate API keys securely.
- **API Gateway Layer:** A core proxy middleware that intercepts requests, validates API keys, proxies the request using Axios, and logs the response latency and status.
- **Rate Limiting:** Protects the upstream APIs from abuse by tracking requests per minute.
- **Billing Engine:** Usage-based billing calculation (e.g., Free 1000 requests, then ₹0.5 / 100 requests).
- **Dashboard Analytics:** Visual representation of API usage over time using Recharts.

## Tech Stack
**Frontend:**
- React (Vite)
- Tailwind CSS (Premium Glassmorphism Design)
- Recharts (Usage Graphs)
- React Query (Data Fetching)
- Lucide React (Icons)

**Backend:**
- Node.js & Express.js
- MongoDB & Mongoose (with indexing for fast log querying)
- Axios (Proxy forwarding)
- Express Rate Limit (DDoS Protection)

## Submission Links
- **GitHub Backend Link:** `[YOUR_BACKEND_GITHUB_LINK_HERE]`
- **GitHub Frontend Link:** `[YOUR_FRONTEND_GITHUB_LINK_HERE]`
- **Backend Deployment:** `[YOUR_BACKEND_DEPLOY_LINK_HERE]` (e.g. Render/Railway)
- **Frontend Deployment:** `[YOUR_FRONTEND_DEPLOY_LINK_HERE]` (e.g. Vercel)
- **Demo Video:** `[LINK_TO_SCREEN_RECORDING_HERE]`

## Setup Instructions

### Backend Setup
```bash
cd backend
npm install
# Create a .env file with PORT, MONGO_URI, and JWT_SECRET
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

## Screenshots
*(Replace the brackets with actual image URLs of your frontend)*

**1. Platform Dashboard**
![Dashboard Screenshot]([INSERT_DASHBOARD_IMAGE_URL])

**2. API Management & Key Rotation**
![API Keys Screenshot]([INSERT_API_KEYS_IMAGE_URL])

**3. Usage-Based Billing**
![Billing Screenshot]([INSERT_BILLING_IMAGE_URL])

---
*Built with ❤️ by Sarthak Sharma*
