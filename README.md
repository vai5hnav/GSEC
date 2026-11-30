# Government Scheme Eligibility Companion

A mobile-first, voice-first web application that helps citizens discover Indian Central and State welfare schemes they may be eligible for in English, Tamil, Malayalam, Telugu, and Hindi. It combines a deterministic local rule engine, browser-native Web Speech API voice interaction, and transparent eligibility explanations—working 100% locally with zero API keys required.

## Quick Start (Zero Keys Required)

```bash
git clone <REPO_URL>
cd scheme-companion
docker compose up --build
```

Then open [http://localhost:3000](http://localhost:3000) in Chrome or any modern browser.

## Optional AI Enhancement

By default, the app runs in `local-rules` mode using a multilingual slot extractor and deterministic rule engine. To optionally enable Gemini extraction (`gemini-2.5-flash` via `@google/genai`), copy `.env.example` to `.env` and set `GEMINI_API_KEY`:

```bash
cp .env.example .env
```

## Key Features

- **5-Language Voice & Text Support**: English (`en-IN`), Tamil (`ta-IN`), Malayalam (`ml-IN`), Telugu (`te-IN`), and Hindi (`hi-IN`) with editable speech transcripts and spoken readouts.
- **Deterministic Eligibility Engine**: Evaluates Central and State schemes (`server/data/schemes.json`), never treats missing fields as positive matches, and asks one high-impact follow-up question at a time.
- **Quick Demo Scenarios**: One-click synthetic profiles (Tamil Nadu Farmer, Kerala Student, Andhra Pradesh Senior Citizen) localized to the selected language.
- **Guidance & Privacy**: Displays verified/demo data badges, required documents, step-by-step application guides, and never asks for or stores Aadhaar numbers, bank details, OTPs, or passwords. Final eligibility is always decided by official government authorities.
