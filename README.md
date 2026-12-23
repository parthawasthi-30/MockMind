# MockMind

MockMind is an AI-powered mock interview platform. Upload your resume or pick a role, answer AI-generated interview questions by voice or text, and get scored feedback and a downloadable PDF report.

## Features

- **Resume-based interviews:** upload a PDF resume and the AI extracts your role, experience, projects and skills.
- **Technical and HR modes:** questions are generated for the selected mode and role.
- **Voice answers:** speak your answer, and it is transcribed on the server using Groq Whisper.
- **Instant feedback:** every answer is scored for confidence, communication and correctness.
- **Performance report:** charts, question-wise breakdown and a PDF download.
- **History:** review past interviews from your account.
- **Credits system:** each interview uses credits, shown in the top bar.

## Tech Stack

**Frontend (`client`)**
- React 19 with Vite
- Tailwind CSS
- Redux Toolkit
- React Router
- Motion (animations)
- Firebase Authentication (Google sign-in)
- Recharts and jsPDF (report and PDF)

**Backend (`server`)**
- Node.js with Express
- MongoDB with Mongoose
- JWT in httpOnly cookies
- Multer (memory storage for uploads)
- pdfjs-dist (resume text extraction)
- OpenRouter (AI questions, evaluation, resume parsing)
- Groq Whisper (speech-to-text)

## Project Structure

```
MockMind/
├── client/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/   # Step1SetUp, Step2Interview, Step3Report, Navbar, Footer, ...
│       ├── pages/        # Home, Auth, InterviewPage, InterviewHistory, InterviewReport, Pricing
│       ├── redux/        # userSlice, store
│       ├── utils/        # firebase.js
│       ├── config.js
│       └── main.jsx
└── server/
    ├── config/           # connectDb, token
    ├── controllers/      # auth, user, interview
    ├── middlewares/      # isAuth, multer
    ├── models/           # user, interview
    ├── routes/           # auth, user, interview
    ├── services/         # openRouter
    └── index.js
```

## Getting Started

### Prerequisites
- Node.js 18 or newer
- A MongoDB database (local or MongoDB Atlas)
- A Firebase project with Google sign-in enabled
- An OpenRouter API key
- A Groq API key (for voice transcription)

### 1. Clone the repository

```bash
git clone https://github.com/parthawasthi-30/MockMind.git
cd MockMind
```

### 2. Backend setup

```bash
cd server
npm install
```

Create `server/.env`:

```env
PORT=5000
MONGODB_URL=your_mongodb_connection_string
JWT_SECRET=your_long_random_secret
OPENROUTER_API_KEY=your_openrouter_key
GROQ_API_KEY=your_groq_key
CLIENT_URL=http://localhost:5173
```

Start the server:

```bash
npm run dev
```

### 3. Frontend setup

```bash
cd client
npm install
```

Create `client/.env`:

```env
VITE_SERVER_URL=http://localhost:5000
VITE_FIREBASE_APIKEY=your_firebase_web_api_key
```

Start the client:

```bash
npm run dev
```

Open `http://localhost:5173`.

## Deployment

- **Backend:** deploy the `server` folder to Render. Set Root Directory to `server`, Build Command to `npm install`, and Start Command to `npm start`. Add all the variables from `server/.env` in the Render dashboard.
- **Frontend:** deploy the `client` folder to Vercel. Set Root Directory to `client`, and add `VITE_SERVER_URL` (your Render URL) and `VITE_FIREBASE_APIKEY` in the Vercel dashboard.
- **Firebase:** add your Vercel domain under Authentication → Settings → Authorized domains.

## Environment Variables

Never commit `.env` files. They are listed in `.gitignore`.

| Variable | Where | Purpose |
|---|---|---|
| `PORT` | server | Port for the Express server |
| `MONGODB_URL` | server | MongoDB connection string |
| `JWT_SECRET` | server | Signs the login token |
| `OPENROUTER_API_KEY` | server | AI questions, evaluation, resume parsing |
| `GROQ_API_KEY` | server | Speech-to-text for voice answers |
| `CLIENT_URL` | server | Allowed frontend origin for CORS |
| `VITE_SERVER_URL` | client | Backend URL |
| `VITE_FIREBASE_APIKEY` | client | Firebase web API key |

## Known Limitations

- Groq free tier allows about 10 transcription requests per minute, so voice answers may slow down under heavy use.
- Voice input needs internet access to the transcription API and a working microphone.
- Speech-to-text works best in Chrome or Edge.

## License

This project is for learning and personal use. Add a license of your choice before publishing commercially.
