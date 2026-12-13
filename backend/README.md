# CramDeck Free-Tier FastAPI Backend

FastAPI + Google Gemini (`gemini-2.5-flash`) + PyMuPDF (`fitz`) + `scrapetube` + `youtube-transcript-api` + MongoDB Atlas (`M0` free tier).

## Local Development

```bash
cd backend
python -m venv .venv
source .venv/bin/activate  # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Add your free Google AI Studio GEMINI_API_KEY and optional MONGODB_URI in .env
uvicorn main:app --reload --port 8000
```

Set `NEXT_PUBLIC_API_URL=http://localhost:8000` in the Next.js root `.env.local` to connect the frontend.

## Free Deployment on Render + UptimeRobot

1. Push this repo to GitHub and create a **New Web Service** on [Render](https://render.com) using `backend/render.yaml` (`plan: free`).
2. Add environment variables in Render Dashboard:
   - `GEMINI_API_KEY`: From Google AI Studio
   - `MONGODB_URI`: From MongoDB Atlas M0 free cluster
   - `FRONTEND_ORIGINS`: `https://cramdeck.vercel.app,https://cramdeck-sleepysums-projects.vercel.app`
3. Copy your Render service URL (e.g. `https://cramdeck-api.onrender.com`) and set `NEXT_PUBLIC_API_URL` in your Vercel project Environment Variables, then redeploy Vercel.
4. Create a free HTTP(s) monitor on [UptimeRobot](https://uptimerobot.com) pinging `https://cramdeck-api.onrender.com/health` every **14 minutes** to prevent Render free-tier cold starts.
