# MedCheck — Medicine & Cream Adherence Tracker

A lightweight, zero-dependency web interface to track whether you are taking your oral medicines and applying topical creams according to your doctor's instructions.

## Features
- **Guided Add Medicine Wizard (`#/add`)**: Asks for the medicine/cream name, form type (tablet, cream, gel, syrup, drops, spray, etc.), frequency/alternate days, start date, and your doctor's instructions.
- **Groq AI Prescription Analysis**: Sends your prescription description to Groq (`openai/gpt-oss-120b`, `openai/gpt-oss-20b`, or `qwen/qwen3.8-27b`) and generates structured schedule rules plus **small checkable task notes** for every dose or application.
- **Today's Tracker (`#/tracker`)**:
  - Smart alternate-day & custom interval logic (e.g., *Actame 20 mg* starting Dec 26 is **Due** on Dec 26, Dec 28, Dec 30 and shows as a **Rest day** on Dec 27).
  - Interactive date strip to check past, present, and upcoming days.
  - Check off each small task note with completion timestamps and optional remarks.
  - Streak counter, missed-dose indicator, rest-day panel, and optional **AI Check-in**.
- **My Prescriptions (`#/medicines`)**: View all saved items, 14-day adherence bars, pause/resume, edit & re-analyze with Groq AI, or delete.
- **Backup & Restore (`#/settings`)**: Export/import all data as JSON, plus manage your Groq API key and model.

## How to Run
1. **Recommended (Groq AI with zero CORS issues):** Double-click `start.bat` to launch the built-in Windows PowerShell local server at `http://localhost:8787`.
   - You can either paste your Groq API key inside **Groq AI & Settings**, or copy `.env.example` to `.env` and fill in `GROQ_API_KEY`.
2. **Direct open:** You can also double-click `index.html` directly (works with local preview and browser storage; use `start.bat` if your browser blocks direct requests to Groq).

## Deploying to Vercel
This repo includes Vercel Serverless Functions ([api/status.js](api/status.js) and [api/groq.js](api/groq.js)) so Groq AI works without CORS errors in production:
1. Import the repo in Vercel (no build command needed).
2. Go to **Project Settings → Environment Variables** and add `GROQ_API_KEY` with your Groq API key.
3. Click **Redeploy** so the serverless function picks up the key.

> *Note: MedCheck organizes the prescription instructions you enter and is not a substitute for professional medical advice.*
