# AI-Powered YouTube Video Search Chatbot

**Organization:** RILORA DIGITAL SOLUTIONS  
**Project Type:** AI Developer Internship Project  
**Priority Channel:** [CHAITHUTECHS247](https://www.youtube.com/@chaithutechs247)

An intelligent educational YouTube video search chatbot built with **Python Flask**, **NLP query processing**, **HTML5/CSS3/JavaScript**, and the **official YouTube Data API v3**.

## Project Folder Structure

```text
youtube-ai-chatbot/
├── app.py
├── requirements.txt
├── render.yaml
├── .env.example
├── .gitignore
├── README.md
├── backend/
│   ├── __init__.py
│   ├── routes.py
│   ├── youtube_service.py
│   ├── nlp_processor.py
│   └── test_backend.py
├── frontend/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── screenshots/
```

## 1. Install Dependencies

```bash
cd youtube-ai-chatbot
python3 -m venv venv
source venv/bin/activate   # On Windows: venv\Scripts\activate
pip install -r requirements.txt
```

## 2. Configure API Keys (YouTube Required, Gemini Optional)

1. Open [Google Cloud Console](https://console.cloud.google.com/).
2. Create or select a project and enable **YouTube Data API v3**.
3. Create an **API Key** under **APIs & Services > Credentials**.
4. *(Optional)* Create a **Gemini API Key** in Google AI Studio if you want Gemini (`gemini-2.5-flash`) query understanding and follow-up refinement. If `GEMINI_API_KEY=` is left empty, the backend automatically uses the built-in Python NLP fallback.
5. Copy `.env.example` to `.env` and paste your key(s):

```bash
cp .env.example .env
# Edit .env and set YOUTUBE_API_KEY=your_actual_api_key
# Optional: GEMINI_API_KEY=your_gemini_api_key
```

## 3. Run Locally

```bash
python app.py
```

Open `http://localhost:5000` in your browser.

## 4. Test the Chatbot & Backend

Run Python unit tests for NLP processing and channel-priority merging:

```bash
python3 -m unittest backend/test_backend.py
```

Test the health endpoint:

```bash
curl http://localhost:5000/api/health
```

Test the chat search endpoint:

```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Show me DBMS normalization classes"}'
```

## 5. Upload to GitHub

```bash
git init
git add .
git commit -m "Initial commit: AI-Powered YouTube Video Search Chatbot"
git branch -M main
git remote add origin https://github.com/<your-username>/youtube-ai-chatbot.git
git push -u origin main
```

## 6. Deploy on Render

1. Log in to [Render](https://render.com/) and click **New + > Web Service** (or **Blueprint** using `render.yaml`).
2. Connect your GitHub repository (`youtube-ai-chatbot`).
3. Configure:
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app --bind 0.0.0.0:$PORT`
4. Under **Environment Variables**, add:
   - `YOUTUBE_API_KEY` = your YouTube Data API v3 key
5. Click **Create Web Service** and verify `/api/health` after deployment.
