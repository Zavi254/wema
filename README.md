# MamaCircle

Fertility and pregnancy peer support community platform for African diaspora women globally.

Private repository — internal project, not open source.

## Tech Stack

- **Framework**: Next.js 16 (App Router), TypeScript strict mode
- **UI**: Tailwind CSS 4, shadcn/ui ("base-nova" style, zinc base, Lucide icons)
- **Data fetching**: TanStack React Query
- **Charts**: Recharts
- **Error tracking**: Sentry
- **Analytics**: PostHog

Auth, database, real-time chat, video, and storage are planned but not yet installed as of Sprint 1.

## Prerequisites

- Node.js 24+
- npm (this project does not use yarn/pnpm/bun)

## Setup

1. Clone the repo and install dependencies:

   ```bash
   git clone git@github.com:Zavi254/mamacircle.git
   cd mamacircle
   npm install
   ```

2. Copy the environment variable template and fill in real values:

   ```bash
   cp .env.example .env.local
   ```

   See `.env.example` for what each variable is for and which Sprint introduces it. Most are not needed yet — as of Sprint 1, only the PostHog variables are required for the app to run with analytics enabled.

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server |
| `npm run build` | Production build |
| `npm run start` | Run the production build locally |
| `npm run lint` | ESLint |
| `npm run format` | Prettier — writes formatting fixes in place |
| `npx tsc --noEmit` | Type check without emitting output |

## Development Workflow

- Feature work and anything touching application code goes through a branch → PR → CI (GitHub Actions: lint → typecheck → build) → merge. Docs-only changes can go straight to `main`.
- Vercel deploys a preview URL on every PR and redeploys production on merge to `main`.

## Deployment

- **Frontend**: Vercel, connected to this repo
- **Database, Auth, Storage, Real-time, Video**: not yet set up. Dev environment runs on free-tier services; DigitalOcean is the launch target.