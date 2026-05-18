# Security Guard Monitoring & Tracking

Real-time security guard monitoring, patrol tracking, and incident management system built with InstantDB, Next.js, and React Native (Expo).

## Architecture

| App | Stack | Purpose |
|-----|-------|---------|
| `apps/web` | Next.js + Tailwind + Mapbox | Control room dashboard for supervisors |
| `apps/mobile` | React Native / Expo | Field app for security guards |
| `packages/shared` | TypeScript | Shared types, validators, utilities |

## Real-Time Engine

All live data syncs through [InstantDB](https://www.instantdb.com/) — no custom WebSocket servers, no polling, no cache invalidation logic.

## Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Add your InstantDB app ID
cp .env.example .env
# Edit .env with your InstantDB credentials

# 3. Start the web dashboard
cd apps/web
npm run dev

# 4. Start the mobile app
cd apps/mobile
npx expo start
