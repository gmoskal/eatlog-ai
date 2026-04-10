# eatlog.ai

`eatlog.ai` is an Ionic + React demo that turns free-form meal descriptions and voice notes into structured food logs with OpenAI, then stores them in Firebase.

This repository is most useful as a reference for:

- structured JSON extraction from chat completions
- a small, composable hook-based AI architecture
- browser voice recording plus transcription
- wiring Firebase Auth and Firestore into an Ionic frontend

## Key Files

- `src/useChatDialog.ts` implements the generic OpenAI dialog runtime and structured resolution flow
- `src/useFoodLogger.ts` defines the food logging schema, prompt, and domain-specific wrapper
- `src/useRecorder.ts` handles browser audio capture and transcription requests
- `src/model.tsx` owns app state, auth state, derived values, and Firestore synchronization
- `src/demoApiQuota.ts` adds a lightweight client-side quota for demo usage

## Architecture

The project is organized as a small pipeline of specialized hooks rather than a single large AI component.

### Generic AI runtime

`useChatDialog` is the core execution layer. It owns:

- message history
- the current task definition (`goal`)
- the OpenAI request lifecycle
- conversion of a successful model response into a typed `resolved` event

This hook knows nothing about calories or food. It only knows how to run a constrained dialog that should eventually resolve into a typed object.

### Domain agent

`useFoodLogger` is a domain-specific adapter built on top of `useChatDialog`.

It provides:

- the `FoodLog` type
- the required output schema
- the system prompt and starter assistant message
- feature-specific loading state

This is the key design move in the repository: the generic dialog engine stays reusable, while the food-logging behavior lives in a thin domain hook.

### Input agents

The app supports two interchangeable input paths:

- text input goes directly to `logger.ask(...)`
- voice input goes through `useRecorderDesktop`, which records audio, requests a transcription, and forwards plain text into the same `logger.ask(...)` flow

That means text and voice are not separate features. They are simply two entry points to the same food-parsing agent.

### App state and persistence

`ModelProvider` is the application state coordinator. It is responsible for:

- selected date and date navigation
- the current list of logs for a given day
- auth state
- Firestore synchronization
- derived values such as total calories and calendar highlights

The AI layer does not write to Firestore directly. It emits a resolved `FoodLog`, and the model layer decides how to store it. That separation keeps the AI hooks focused on interpretation rather than persistence.

### UI as orchestration

`FoodDialog` mainly acts as an orchestrator:

- it wires `useFoodLogger` and `useRecorderDesktop` together
- passes `onResolved` into `model.addLog(...)`
- renders the conversation stream
- controls modal-level interaction state

In practice, the component works like a composition root for a few smaller agents instead of embedding the entire feature in one large component body.

## Agent Breakdown

If you describe the repository in agent terms, the split looks like this:

- `useRecorderDesktop`: input agent, converts speech into text
- `useChatDialog`: reasoning runtime, manages the model conversation and structured resolution
- `useFoodLogger`: domain agent, defines what valid food logging output looks like
- `ModelProvider`: state and persistence agent, owns local state and Firebase synchronization
- `FoodDialog`: orchestration layer, connects the agents into a single user flow

## Data Flow

The main flow looks like this:

1. The user speaks or types a meal description.
2. The input is normalized to text.
3. `useFoodLogger` sends that text through `useChatDialog`.
4. The model either asks a follow-up question or resolves a structured `FoodLog`.
5. `FoodDialog` receives the resolved object and calls `model.addLog(...)`.
6. `ModelProvider` recalculates derived state and persists the entry to Firestore.

That is why the codebase feels clean: each layer has a narrow responsibility, and the boundary between interpreting user input, rendering UI, and storing data is unusually explicit for a small demo project.

## Stack

- Ionic React
- Vite
- TypeScript
- OpenAI Chat Completions and audio transcription
- Firebase Auth
- Firebase Firestore
- Vitest

## Local Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env`.
3. Fill in your own OpenAI and Firebase values.
4. If you plan to deploy with the Firebase CLI, replace the placeholder in `.firebaserc` or run `firebase use --add`.
5. Start the app with `npm run dev`.

## Environment Variables

The app expects the following variables in your local `.env` file:

- `VITE_OPENAI_API_KEY`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_STORAGE_BUCKET`
- `VITE_FIREBASE_MESSAGING_SENDER_ID`
- `VITE_FIREBASE_APP_ID`
- `VITE_FIREBASE_MEASUREMENT_ID` (optional)

## Available Scripts

- `npm run dev`
- `npm run build`
- `npm run preview`
- `npm run test.unit -- --run`
- `npm run test.e2e`
- `npx eslint .`

## Security Notes

This is still a demo-first architecture. OpenAI requests are made directly from the browser, which is acceptable for a prototype but not for production.

If you publish or fork this project:

- keep API keys in local env files only
- use your own Firebase project instead of a shared one
- move OpenAI calls behind a backend or serverless layer before any production use
- review Firebase rules, quotas, and abuse protections

## Open Source Release Checklist

Before publishing this repository on GitHub, make sure to:

- rotate any OpenAI keys that were used during local development
- clean git history if you want to remove old Firebase debug logs or personal identifiers from past commits
- add a `LICENSE` file
- decide whether you want to keep `package-lock.json`, `yarn.lock`, or only one of them

## Current Status

Verified locally on April 10, 2026:

- `npm run build` passes
- `npm run test.unit -- --run` passes
- `npx eslint .` reports warnings only

The production build still emits large chunk warnings from Vite, so code-splitting would be a sensible next improvement if the app keeps growing.
