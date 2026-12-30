# InterviewIQ

InterviewIQ is a full-stack AI interview preparation platform. It helps users practice technical and HR interviews, analyze resumes, review interview reports, track progress, and purchase additional credits.

## Features

- User registration, login, logout, Google authentication, and password reset
- AI-generated interview questions based on the selected role and interview type
- Technical, HR, and resume-based interview workflows
- Resume upload and AI-powered resume analysis
- Automated answer submission and interview completion reports
- Interview history, dashboard statistics, and analytics
- Razorpay payment orders, verification, plans, and payment history
- Protected routes, JWT authentication, and HTTP-only cookie support
- CORS configuration and API rate limiting

## Tech Stack

### Frontend

- React 19
- Vite 7
- React Router
- Redux Toolkit
- Tailwind CSS
- Firebase Authentication
- Axios
- Recharts
- Razorpay Checkout

### Backend

- Node.js
- Express 5
- MongoDB with Mongoose
- JWT
- Firebase Admin token verification
- OpenRouter and Gemini AI integrations
- Razorpay
- Multer
- PDF.js

## Project Structure

```text
interviewIQ/
├── backend/
│   ├── controllers/       # Request handlers
│   ├── middlewares/       # Authentication, uploads, and rate limiting
│   ├── models/            # Mongoose models
│   ├── routes/            # Express API routes
│   ├── services/          # AI, evaluation, and payment integrations
│   ├── utils/             # Shared backend utilities
│   └── index.js           # Backend entry point
└── frontend/
    ├── public/            # Static public assets
    └── src/
        ├── components/    # Reusable UI components
        ├── pages/         # Application pages
        ├── redux/         # Redux store and user state
        └── utils/         # API and Firebase utilities
```

## Prerequisites

- Node.js 18 or newer
- npm
- MongoDB local instance or MongoDB Atlas
- Firebase project
- OpenRouter or Gemini API credentials
- Razorpay account credentials for payments

## Environment Variables

Create `backend/.env` with:

```env
PORT=8000
NODE_ENV=development
MONGODB_URL=mongodb://127.0.0.1:27017/interviewiq
JWT_SECRET=your_jwt_secret
CORS_ORIGIN=http://localhost:5173
FRONTEND_URL=http://localhost:5173

FIREBASE_PROJECT_ID=your_firebase_project_id

# OpenRouter AI provider
OPENROUTER_API_KEY=your_openrouter_api_key
OPENROUTER_PRIMARY_MODEL=openai/gpt-4o-mini
OPENROUTER_FALLBACK_CLAUDE=anthropic/claude-3.5-haiku
OPENROUTER_FALLBACK_GEMINI=google/gemini-2.0-flash-001

# Optional Gemini fallback
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.0-flash
AI_TIMEOUT_MS=25000

RAZORPAY_KEY_ID=your_razorpay_key_id
RAZORPAY_KEY_SECRET=your_razorpay_key_secret
```

Create `frontend/.env` with:

```env
VITE_SERVER_URL=http://localhost:8000
VITE_FIREBASE_APIKEY=your_firebase_web_api_key
VITE_RAZORPAY_KEY_ID=your_razorpay_key_id
```

The backend defaults to `http://localhost:8000`, and the frontend defaults to `http://localhost:5173`.

> Never commit real API keys, database credentials, JWT secrets, or payment secrets. Both `.env` files are ignored by Git.

## Installation

From the project root:

```bash
cd backend
npm install

cd ../frontend
npm install
```

## Running the Project

Start the backend in one terminal:

```bash
cd backend
npm run dev
```

Start the frontend in another terminal:

```bash
cd frontend
npm run dev
```

Open `http://localhost:5173` in a browser.

The backend health endpoint is available at:

```text
http://localhost:8000/api/health
```

## Available Scripts

### Backend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the API server with Nodemon |

### Frontend

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## API Overview

| Area | Base route |
| --- | --- |
| Authentication | `/api/auth` |
| Current user and profile | `/api/user` |
| Interviews and resumes | `/api/interview` |
| Payments | `/api/payment` |
| Health check | `/api/health` |

## Production Notes

- Set `NODE_ENV=production` on the backend.
- Set `CORS_ORIGIN` to the deployed frontend origin.
- Set `FRONTEND_URL` to the public frontend URL.
- Deploy MongoDB and the backend on trusted services with network access restricted where possible.
- Configure Firebase Authentication and the Firebase project consistently across environments.
- Use production Razorpay keys only on the production backend and public checkout key on the frontend.
