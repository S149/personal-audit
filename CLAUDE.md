# CLAUDE.md

A personal web app for a single user: FOP (Ukrainian sole proprietor) records, payments for drum lessons and the gym, and body measurements. See [README.md](README.md) for the description and plan.

@AGENTS.md

## Language

- The project is kept in English: code, identifiers, comments, documentation, commit messages, branch names and pull requests.
- Exceptions: the app's interface (all user-facing text) is in Ukrainian, and chat with the user may be in Ukrainian.

## Current state

The gym section works with a local database (`data/local.db`). Not deployed.

- `npm run dev`: development server
- `npm test`, `npm run typecheck`, `npm run build`: checks
- `npm run db:generate` after editing `src/db/schema.ts`, then `npm run db:migrate`

Calculations live in `src/lib/gym.ts` (pure functions, covered by `tests/`). Server actions are in `src/app/gym/actions.ts`.

## Stack

Next.js (App Router), TypeScript, Turso (libSQL), Drizzle ORM, Tailwind CSS, Vercel.

## Rules

### Privacy and security

- Financial data and measurements are private. Never commit real data, Excel exports or database dumps.
- Keep secrets (Turso token, password) only in `.env.local` and Vercel environment variables. The repository holds only `.env.example` without values.
- Every page, server action and API route checks authentication.
- Use made-up data for tests and examples.

### Data

- Store money as an integer in minor units (kopiykas), never as `float`. Store the currency next to the amount.
- Store calendar dates as `YYYY-MM-DD`. Compute "today", month and quarter in the `Europe/Kyiv` time zone (the Vercel server runs in UTC).
- Do not hardcode FOP tax rates or limits: store them with an effective-from date. Verify current values against an official source.
- Change the database schema only through migrations.

### Interface and code

- Design for the phone first.
- Start with the simple solution: no roles, sign-up or anything else a single user does not need.
