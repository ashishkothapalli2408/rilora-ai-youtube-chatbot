# AI-Powered YouTube Video Search Chatbot

**Organization:** RILORA DIGITAL SOLUTIONS  
**Project Type:** AI Developer Internship Project  
**Priority Channel:** [CHAITHUTECHS247](https://www.youtube.com/@chaithutechs247)

An AI-powered educational YouTube video search chatbot built with **React + Express + TypeScript** (live web app) and a standalone **Python Flask** deliverable under `youtube-ai-chatbot/`, powered by the **official YouTube Data API v3**.

## Environment Variables

Copy `.env.example` to `.env` (or configure secrets in your hosting environment):

| Variable | Required | Description |
| --- | --- | --- |
| `YOUTUBE_API_KEY` | Required for live search | Official YouTube Data API v3 key for `search.list` and batched `videos.list` duration/view metadata. |
| `GEMINI_API_KEY` | Optional | Enables Gemini (`gemini-2.5-flash`) structured query extraction, typo/acronym expansion, and multi-turn follow-ups. Automatically falls back to the built-in NLP processor if omitted or unavailable. |
| `APP_URL` | Optional | Public URL where the application is hosted. |

```bash
GEMINI_API_KEY=
YOUTUBE_API_KEY=your_youtube_data_api_v3_key_here
```

## Key Features

- **Natural-Language Query Processing & Acronym Expansion:** Supports optional Gemini (`gemini-2.5-flash`) structured JSON parsing with seamless rule-based NLP fallback, spell correction, acronym expansion (`OS`, `DBMS`, `DSA`, `OOP`, `CN`), and follow-up refinements.
- **CHAITHUTECHS247 Priority Ranking:** Fetches and ranks relevant core tutorials from `CHAITHUTECHS247` first, followed by coding/interview walkthroughs and general YouTube results.
- **Duration & View Count Enrichment:** Batches `videos.list` (`part=contentDetails,statistics`) to display `MM:SS` / `HH:MM:SS` duration badges and formatted view counts (`124K views`, `1.2M views`).
- **Quick Filter Pills & Session History:** Includes one-click filter chips (`All Results`, `CHAITHUTECHS247`, `Beginner / Crash Course`, `In-Depth / Full Lecture`) and a compact **Recent Searches** bar backed by `sessionStorage`.

## Run & Test

```bash
npm install
npm run dev
```

Standalone Flask deliverables are located in `youtube-ai-chatbot/`.
