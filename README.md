# ⚡ AI-Based Smart Complaint Management System

A full-stack MERN application with AI-powered complaint analysis, built for the ESE Examination — AI Driven Full Stack Development (AI308B).

## 🚀 Live Demo

- **Frontend (Vercel):** `https://your-app.vercel.app`
- **Backend API (Render):** `https://your-backend.onrender.com`

## 📋 Features

- ✅ **Complaint Registration** — Submit complaints with name, email, title, description, category & location
- ✅ **Complaint Tracking** — View, filter, search, and manage all complaints
- ✅ **AI Analysis** — Priority detection, department routing, summarization, auto-response
- ✅ **JWT Authentication** — Secure login/signup with bcrypt password hashing
- ✅ **Admin Controls** — Status updates and complaint deletion
- ✅ **Responsive Design** — Mobile-first dark theme UI

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite + React Router DOM |
| Backend | Node.js + Express.js |
| Database | MongoDB + Mongoose |
| AI | Google Gemini API (with rule-based fallback) |
| Auth | JWT + bcrypt |
| Deployment | Vercel (FE) + Render (BE) |

## 📁 Project Structure

```
ese-fsd/
├── backend/
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── complaintController.js
│   │   └── aiController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── validationMiddleware.js
│   ├── models/
│   │   ├── Complaint.js
│   │   └── User.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── complaintRoutes.js
│   │   └── aiRoutes.js
│   ├── .env
│   ├── .env.example
│   └── server.js
└── frontend/
    ├── src/
    │   ├── api/
    │   │   ├── axios.js
    │   │   └── complaints.js
    │   ├── context/
    │   │   └── AuthContext.jsx
    │   ├── components/
    │   │   ├── Navbar.jsx
    │   │   └── Navbar.css
    │   └── pages/
    │       ├── Home.jsx
    │       ├── RegisterComplaint.jsx
    │       ├── ComplaintList.jsx
    │       ├── ComplaintDetail.jsx
    │       ├── AIAnalysis.jsx
    │       ├── Login.jsx
    │       └── Signup.jsx
    └── index.html
```

## 🔌 API Endpoints

### Complaint APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/complaints` | Add new complaint |
| `GET` | `/api/complaints` | Get all complaints (with filters) |
| `GET` | `/api/complaints/:id` | Get complaint by ID |
| `PUT` | `/api/complaints/:id` | Update complaint status |
| `DELETE` | `/api/complaints/:id` | Delete complaint |
| `GET` | `/api/complaints/search?location=Ghaziabad` | Search by location |

### Auth APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/auth/signup` | Register user |
| `POST` | `/api/auth/login` | Login user |
| `GET` | `/api/auth/me` | Get profile (protected) |

### AI APIs
| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/analyze` | Analyze complaint with AI |

## ⚙️ Setup Instructions

### Backend Setup

```bash
cd backend
npm install
# Create .env file with your values
npm run dev
```

**Required `.env` values:**
```
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/complaint-db
JWT_SECRET=your_secret_key
GEMINI_API_KEY=your_gemini_api_key  # Optional - falls back to rule-based
```

### Frontend Setup

```bash
cd frontend
npm install
# Update .env with your backend URL
npm run dev
```

**Frontend `.env`:**
```
VITE_API_URL=http://localhost:5000/api
```

## 🤖 AI Integration

The AI system uses **Google Gemini 1.5 Flash** for:
- Priority classification (Critical / High / Medium / Low)
- Department routing (Water Supply Board, PWD, etc.)
- Complaint summarization
- Auto-generated citizen response

If `GEMINI_API_KEY` is not set, the system **falls back to a rule-based engine** that analyzes keywords to determine priority and department.

## 🔐 Security

- JWT tokens with 7-day expiry
- bcrypt password hashing (10 salt rounds)
- Protected routes with Bearer token middleware
- Input validation on all endpoints
- CORS configured for production

## 🧪 Test Cases

| Test | Expected Result |
|------|----------------|
| Add valid complaint | 201 - Complaint stored |
| Missing title field | 400 - Validation error |
| Invalid email | 400 - Error message |
| Filter by location | Matching complaints |
| Valid login | 200 - JWT token |
| Invalid password | 401 - Unauthorized |
| Access without token | 401 - Access denied |

## 👨‍💻 Author

B.Tech 4th Semester — ESE Examination 2025-26
Subject: AI Driven Full Stack Development (AI308B)
