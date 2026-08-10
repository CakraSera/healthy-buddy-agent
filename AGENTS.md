# Health Buddy Agent Guide

## Workspace

- Use pnpm 11.10.0 from the repository root; workspaces are `apps/**` and `packages/**`.
- `apps/api` (`api`) is the Hono server on port 8000. Its entrypoint is `src/index.ts`; `/api/chat` is implemented in `src/modules/chat/router.ts`.
- `apps/platform` (`platform`) is the React 19/Vite client on port 3000. Read its scoped `AGENTS.md` before frontend work and run any matching TanStack Intent command it requires.
- `packages/agent` (`@devscale/agent`) owns agent construction, prompts, OpenAI-compatible model setup, Tavily tools, and Langfuse tracing. The API consumes its TypeScript source directly through `workspace:*`.

## Commands

- Install: `pnpm install`.
- Run all workspace dev scripts in parallel: `pnpm dev`.
- Run one service: `pnpm --filter api dev` or `pnpm --filter platform dev`.
- Build one app: `pnpm --filter api build` or `pnpm --filter platform build`.
- Type-check the shared package: `pnpm --filter @devscale/agent exec tsc --noEmit`; it has no build script.
- Exercise the agent without the UI/API: `pnpm --filter @devscale/agent runner:dev`.
- There is no configured lint, formatter, or test suite; use the affected package build/type-check as focused verification.
- Current baseline: the platform build and agent type-check pass. The API build fails because `prisma.config.ts` is matched outside the configured `rootDir: ./src`; do not attribute that pre-existing failure to unrelated edits.

## Environment And Database

- Backend and agent scripts load the single root `.env` via `dotenv -e ../../.env --`; do not add package-local env files.
- Required keys are `OPENAI_BASE_URL`, `OPENAI_API_KEY`, `TAVILY_API_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_BASE_URL`, `NODE_ENV`, and `DATABASE_URL`.
- Start local Postgres with `docker compose up -d db`; it exposes Postgres 16 on localhost port 15433.
- Prisma commands are `pnpm --filter api db:generate`, `pnpm --filter api db:migrate`, and `pnpm --filter api db:studio`.
- Prisma Client is generated into `apps/api/src/generated/prisma`, not imported from the default `@prisma/client` entrypoint. Review `prisma/schema.prisma` before migrations because its memory models originate from `@anvia/memory-prisma`.

## Wiring And Generated Files

- Chat flow is platform `useChat` -> `POST /api/chat` -> `createAgent` -> Prisma memory -> JSONL `createEventStream`. `GET /api/chat` loads persisted messages for initial UI state.
- Both API routes currently share hardcoded session `session-123`; there is no user/session isolation or authentication.
- Extend agent behavior through `packages/agent/src/agent.ts` options and Anvia tools/instructions rather than duplicating agent construction in an app.
- The platform uses file routes under `apps/platform/src/routes`. After adding or renaming routes, run `pnpm --filter platform generate-routes`; never hand-edit `src/routeTree.gen.ts`.
- Keep the chat UI on `@anvia/react` and `@anvia/react-ui` primitives (`ChatProvider`, `Thread`, `Composer`, `Message`) so JSONL streaming and message-part rendering stay compatible.
