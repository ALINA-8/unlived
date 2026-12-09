# UNLIVED

**An interactive archive of lives you haven't lived.**

Explore who you could become before deciding who you want to be.

[Live Demo](https://unlived-eight.vercel.app)

Created for **GenHacks 2026**.

## About

UNLIVED is an AI-powered interactive experience that transforms personal decisions, interests, and aspirations into alternative fictional lives.

The project was inspired by the paradox of choice: having more possibilities does not necessarily make choosing easier.

Instead of predicting the future or recommending a particular decision, UNLIVED allows users to explore how different lifestyles might feel through everyday experiences, personal memories, and self-reflection.

## Features

- **Decision Mode** — explore alternative paths based on a specific decision.
- **Explore Mode** — discover possible lifestyles based on personal interests.
- **Interactive Smartphone** — photographs, conversations, notes, calendar, daily routines, finances, places, and timelines.
- **Future Package** — personal letters, meaningful objects, receipts, and connected memories.
- **Fragments** — collect moments that resonate with you.
- **Reflection** — compare alternative lives according to your own values.
- **Return to Yourself** — turn discoveries into small real-life experiments.
- **Personal Library** — save and revisit generated lives.
- **Built-in Demo** — explore a prepared archive without making live AI requests.

## How It Works

UNLIVED uses a multi-stage, photo-first generation pipeline.

1. Interpret the user's interests or decision.
2. Plan independent alternative life paths.
3. Search multiple photography providers.
4. Analyze and verify candidate photographs.
5. Reject unsuitable images and search for replacements.
6. Generate narratives using selected photographs as context.
7. Validate archive structure, financial calculations, and artifact connections.
8. Deliver completed interactive archives progressively.

Different AI models handle different tasks, including planning, visual analysis, and narrative generation.

Fallback mechanisms help handle overloaded models, rate limits, and unavailable services.

## Architecture

```text
User Input
    |
    v
Independent Life Planning
    |
    v
Photo Collection and Visual Analysis
    |
    v
Narrative Generation
    |
    v
Archive Validation
    |
    v
Interactive Life Archive
    |
    v
Reflection and Personal Experiments
```

## Built With

### Frontend

- React
- JavaScript
- CSS
- HTML
- Vite
- LocalStorage

### Backend

- Node.js
- Express.js
- REST APIs

### Artificial Intelligence

- Google Gemini API
- Groq API

### Photography Providers

- Pixabay
- Unsplash
- Openverse
- Wikimedia Commons

### Deployment

- Vercel — frontend
- Render — backend
- GitHub — source code

## Local Development

### Requirements

- Node.js
- npm
- API credentials for the external services

### 1. Clone the repository

```bash
git clone https://github.com/ALINA-8/unlived.git
cd unlived
npm install
```

### 2. Configure the backend

```bash
cd server
npm install
```

Create a `.env` file inside the `server` directory:

```env
GEMINI_API_KEY=your_key
GROQ_API_KEY=your_key
PIXABAY_API_KEY=your_key
UNSPLASH_ACCESS_KEY=your_key
OPENVERSE_CLIENT_ID=your_client_id
OPENVERSE_CLIENT_SECRET=your_client_secret
```

Never commit real API credentials to GitHub.

### 3. Start the backend

From the `server` directory:

```bash
node index.js
```

The local backend runs at:

http://localhost:3001

### 4. Start the frontend

Open another terminal and navigate to the project root:

```bash
npm run dev
```

Open:

http://localhost:5173

## Privacy and Limitations

UNLIVED generates fictional experiences, not predictions.

Generated conversations, financial information, personal events, and future scenarios should not be interpreted as factual information or professional advice.

Personal archives, fragments, and reflections are stored locally in the browser. Generation requests are processed by the backend and external AI services.

The project uses free-tier services, so generation may be affected by API quotas, service availability, and hosting limitations.

If live generation is temporarily unavailable, the built-in demo can still be explored without making AI requests.

Photographs are sourced from external photography providers. Available attribution and licensing information is included in the application.

## Development

UNLIVED was developed as a solo hackathon project.

The main technical challenges included coordinating multiple APIs, handling model overload, improving photograph relevance, maintaining narrative consistency, and designing an immersive experience without overwhelming the user.

## Future Development

- Faster and more reliable generation.
- Improved visual analysis.
- More interconnected personal narratives.
- Multilingual support.
- Improved accessibility.
- Extended reflection and experiment tracking.

---

**The future is not something to predict. It's something to explore.**
