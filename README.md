# Tenure

Tenure is a two-sided hiring platform. Applicants track their job search on a kanban board. Companies publish postings, review applicants and see how their postings perform.

![Tenure landing page](docs/landing.png)

## Features

**For applicants**

- Drag-and-drop kanban board that tracks each application by stage
- Job search in plain language, with filters for the details
- Side-by-side comparison of saved roles
- Company news with AI summaries, on the application card or as an email digest
- Interview calendar, documents and messages to the company

**For companies**

- Job postings written by hand or imported from a PDF
- Applicant pipeline with documents, interviews and rejection handling
- Analytics on views, conversion, time to apply and pay against comparable roles
- Paid plans and promoted postings through Stripe

![Applicant kanban board](docs/board.png)

## Run it

You need Docker.

1. Copy the example settings: `cp .env.example .env`
2. Set `JWT_SECRET` and `JWT_REFRESH_SECRET` in `.env` to two different random strings. `openssl rand -hex 32` generates one.
3. Start the app and its database: `docker compose up --build`
4. Open http://localhost:3000, register as an applicant or a company, and pick the free option on the plan page.

The database starts empty. To see a posting on the board, register a company, create a posting and choose **Publish** in its "..." menu. Then log out and register an applicant with a different email.

AI (including PDF import), email, payments and location suggestions each need their own keys, listed in [.env.example](.env.example). Company analytics is a paid feature, so it needs Stripe test keys and price IDs. Everything else works without them.

## Develop

You need Node.js 22 or newer, Docker for the database, and the `.env` file from steps 1 and 2 above. If the full app is running in Docker, stop it first with `docker compose stop app`, because both use port 3000.

```bash
npm install
docker compose up -d mongo
npm run dev
```

One process serves the API and the client, with hot reload, on http://localhost:3000.

| Command         | What it does                               |
| --------------- | ------------------------------------------ |
| `npm run dev`   | Start the app with hot reload              |
| `npm run build` | Type-check and build client and server     |
| `npm start`     | Run the build                              |
| `npm test`      | Run the API tests                          |
| `npm run lint`  | Check code style                           |

## How it is built

```
src/
  client/   React 19, Vite, Tailwind CSS, TanStack Query, Zustand, dnd-kit
  server/   Express 5, Mongoose, Zod, node-cron
```

Express serves the REST API under `/api/v1` and the React client on every other path, so the app has one origin and needs no CORS setup.

A request passes through `routes`, `controllers` and `services` to the Mongoose `models`. `adapters` wrap Groq (AI), Resend (email) and the news sources. Every JSON response has the same shape: `{ "data": ..., "error": ... }`.

On the client, TanStack Query holds server data and Zustand holds board state. Moving a card updates the board at once and rolls back if the request fails.

## Credits

Tenure began as a university project by a team of four. This repository merges the original frontend and backend into one app and starts with a fresh history.
