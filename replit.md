# Workspace

## Overview

pnpm workspace monorepo using TypeScript. Each package manages its own dependencies.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **API framework**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod (`zod/v4`), `drizzle-zod`
- **API codegen**: Orval (from OpenAPI spec)
- **Build**: esbuild (CJS bundle)

## Artifacts

### Refugee Wellbeing Hub (`artifacts/refugee-wellbeing`)

A full-featured React + Vite web app for refugee mental health support.

**Features:**
- Firebase Authentication (email/password) with hardcoded Firebase config (project: `itc404web-aa1df`)
- Firebase Firestore for user profiles, mood logs, chat history, peer rooms
- Firebase Storage for profile photo uploads
- **Home Dashboard** — mood stats, streak counter, line chart
- **Mood Tracker** — anxiety/sleep sliders, history chart, CSV export
- **PTSD Screening** — PCL-5 questionnaire with color-coded scoring
- **Saha AI Chat** — OpenAI GPT-4o-mini powered culturally sensitive companion
- **Coping Tools** — 4-7-8 breathing, 5-4-3-2-1 grounding, CBT thought reframer
- **Peer Support** — Firestore-backed real-time peer chat with block/report
- **Translator** — MyMemory free API + browser speech synthesis TTS
- **Hotel Finder** — Leaflet map + Overpass API to find nearby hotels
- **Profile** — editable profile, photo upload, OpenAI key management
- Demo mode (works without Firebase account)
- Dark mode with localStorage persistence

**Firebase Config (hardcoded):**
```json
{
  "apiKey": "AIzaSyCWOMB7TflDO346F0jVxf4cVQDoLTwcD4A",
  "authDomain": "itc404web-aa1df.firebaseapp.com",
  "projectId": "itc404web-aa1df",
  "storageBucket": "itc404web-aa1df.firebasestorage.app",
  "messagingSenderId": "1094877771048",
  "appId": "1:1094877771048:web:c5ff3a4bbeb25c910e4c1d"
}
```

## Key Commands

- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- `pnpm --filter @workspace/api-server run dev` — run API server locally
- `pnpm --filter @workspace/refugee-wellbeing run dev` — run Wellbeing Hub locally

See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details.
