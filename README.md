# UNLIVED

An interactive archive of lives you haven't lived.

UNLIVED is an experimental experience for exploring
possible futures through fictional personal archives.

Rather than predicting the future or recommending
a particular decision, it presents imagined lives
through everyday digital and physical artifacts.

## Features

- Decision-based and interest-based exploration
- AI-generated fictional future lives
- Interactive smartphone archives
- Photographs, conversations, notes and calendars
- Fictional financial and everyday-life records
- Physical keepsakes and future letters
- Saved fragments and personal reflections
- Local archive storage
- Built-in demonstration experience

## Technology

- React and Vite
- Node.js and Express
- Google Gemini
- Multiple photographic search providers
- Browser local storage

## Architecture

### Frontend

The frontend handles exploration, archive navigation,
interactive artifacts, saved fragments and reflection.

### Backend

The backend handles AI generation, photographic discovery,
visual inspection, archive validation and progressive
delivery of generated lives.

Photographs are collected and inspected before the
corresponding fictional narratives are generated.

## Local development

Install frontend dependencies:

    npm install

Install backend dependencies:

    cd server
    npm install

Configure the required API credentials in server/.env.
Never commit API credentials to version control.

Start the backend:

    cd server
    node index.js

In a separate terminal, start the frontend:

    npm run dev

Open http://localhost:5173.

## Production build

    npm run build

## Privacy and limitations

Generated lives are fictional possibilities, not forecasts.

External AI and image providers process requests required
for generation. Personal archives and reflections are
stored locally in the browser.

Photographs retain their original source information.

API availability, quotas and response times may affect
generation performance.

Public deployment requires secure environment variables,
appropriate request limits and provider compliance.
