# IELTS Speaking Coach

A browser-based IELTS Speaking practice tool designed for OSR preparation.

## Features
- Full mock test flow: Part 1 → Part 2 → Part 3
- Interactive/adaptive follow-up questions
- Targeted Part 1, 2, or 3 practice
- Browser microphone speech recognition
- Examiner text-to-speech
- Part 2 cue-card preparation timer
- Automatic transcript
- Heuristic fluency, vocabulary, grammar, and speaking-rate feedback
- Retry last question
- Local progress/history storage
- Mobile-friendly responsive UI
- Light/dark theme

## Run locally
Open `index.html` in Chrome or Edge.

For microphone access, browsers often require HTTPS or localhost. A simple local server is recommended:

### Python
```bash
python -m http.server 8000
```
Then open:
http://localhost:8000

## Deploy online
This is a static app. Upload the folder to any static host:
- GitHub Pages
- Netlify
- Cloudflare Pages
- Vercel static hosting

No backend is required.

## Important limitation
Browser speech recognition can transcribe speech but cannot reliably score IELTS pronunciation. The pronunciation value shown by this version is therefore a neutral placeholder estimate and is clearly marked in the UI. For true pronunciation scoring and AI-generated examiner follow-ups, connect the app to a speech-analysis/LLM backend.

## Browser support
Best in current Chrome or Edge because the app uses the Web Speech API (`SpeechRecognition` / `webkitSpeechRecognition`) and `speechSynthesis`.
