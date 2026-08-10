# Health Buddy

Health Buddy is a full-stack, chat-based AI assistant intended as a foundation for wellness conversations about topics such as sleep, food, movement, and stress. It provides a responsive chat interface, streams model responses from a Hono API, can search and extract information from the web through Tavily, and stores conversation history in PostgreSQL.

> Health Buddy is not a medical diagnosis or emergency service. The current agent prompt is a general assistant prompt and should be expanded with appropriate health-safety instructions before production use.

## Features

- Streaming AI chat over a JSONL response stream
- Persistent conversation history backed by PostgreSQL and Prisma
- OpenAI-compatible model configuration with a configurable base URL
- Web search and URL extraction tools powered by Tavily
- Langfuse tracing for agent runs and model activity
- Markdown, attachment, and tool-part rendering in chat messages
- Copy, regenerate, and stop-generation controls
- Responsive React chat interface
- Standalone agent runner for testing the agent without the web applications

## Tech Stack

| Area | Technology |
| --- | --- |
| Monorepo | pnpm workspaces |
| Language | TypeScript |
| Frontend | React 19, Vite, TanStack Router |
| Styling and UI | Tailwind CSS 4, shadcn/ui configuration, Base UI, `@anvia/react-ui` |
| Chat client | `@anvia/react` |
| API | Hono, `@hono/node-server` |
| Agent runtime | `@anvia/core` |
| Model provider | `@anvia/openai` with an OpenAI-compatible API |
| Agent streaming | `@anvia/server` |
| Database | PostgreSQL 16 |
| ORM and memory | Prisma 7, `@prisma/adapter-pg`, `@anvia/memory-prisma` |
| Web tools | Tavily |
| Observability | Langfuse |
| Validation | Zod |
| Local infrastructure | Docker Compose |

## Project Structure

```text
apps/
  api/          Hono API, Prisma schema, migrations, and chat routes
  platform/     React/Vite chat application
packages/
  agent/        Shared agent construction, prompts, tools, model, and tracing
```

The main request flow is:

```text
React useChat
  -> POST http://localhost:8000/api/chat
  -> Anvia agent
  -> OpenAI-compatible model and optional Tavily tools
  -> Prisma conversation memory
  -> JSONL stream back to the browser
```

## Prerequisites

- Node.js 22.13 or newer
- pnpm 11.10.0
- Docker with Docker Compose, or another accessible PostgreSQL server
- An OpenAI-compatible API key and base URL
- A Tavily API key
- A Langfuse project and API keys

The lockfile can provision the expected pnpm version when pnpm's package-manager management is enabled. To activate pnpm through Corepack manually:

```bash
corepack enable
corepack prepare pnpm@11.10.0 --activate
```

## Setup

### 1. Install dependencies

Run from the repository root:

```bash
pnpm install
```

### 2. Configure environment variables

Create `.env` in the repository root:

```dotenv
OPENAI_BASE_URL=https://your-openai-compatible-provider.example/v1
OPENAI_API_KEY=your-api-key
TAVILY_API_KEY=your-tavily-api-key
LANGFUSE_SECRET_KEY=your-langfuse-secret-key
LANGFUSE_PUBLIC_KEY=your-langfuse-public-key
LANGFUSE_BASE_URL=https://cloud.langfuse.com
NODE_ENV=development
DATABASE_URL=postgresql://postgres:postgres@localhost:15433/postgres
```

The API and standalone agent runner load this root file automatically. Do not create package-level `.env` files.

The configured default model is `deepseek-v4-flash`. Your `OPENAI_BASE_URL` provider must expose that model, or you must change `packages/agent/src/providers/openai.ts` to a model available from your provider.

### 3. Start PostgreSQL

Start the included PostgreSQL 16 service:

```bash
docker compose up -d db
```

It is exposed at `localhost:15433` with database, username, and password all set to `postgres`.

### 4. Generate Prisma Client and apply migrations

```bash
pnpm --filter api db:generate
pnpm --filter api db:migrate
```

Prisma Client is generated into `apps/api/src/generated/prisma`.

## Running the Application

Start the API and frontend together from the repository root:

```bash
pnpm dev
```

Open:

- Frontend: `http://localhost:3000`
- API: `http://localhost:8000`

To run the services separately:

```bash
pnpm --filter api dev
pnpm --filter platform dev
```

To stop the local database:

```bash
docker compose down
```

## API Reference

Base URL: `http://localhost:8000`

### `GET /api/chat`

Loads persisted messages for the current chat session.

Example:

```bash
curl http://localhost:8000/api/chat
```

The response is JSON containing the messages loaded from Anvia's Prisma memory store.

### `POST /api/chat`

Sends the latest user message to the agent. The request is designed for the `@anvia/react` `useChat` message format.

Example request shape:

```json
{
  "messages": [
    {
      "role": "user",
      "parts": [
        {
          "type": "text",
          "text": "How can I improve my sleep routine?"
        }
      ]
    }
  ]
}
```

The response is a streaming JSONL event stream produced by `@anvia/server`. The frontend consumes this stream through `useChat`; it is not a single JSON response.

The API currently uses one hardcoded session ID, `session-123`, for both endpoints. All users therefore share the same conversation history. Authentication and per-user session isolation are not implemented.

## External APIs Used

### OpenAI-Compatible API

Used to generate assistant responses. It is configured by `OPENAI_BASE_URL` and `OPENAI_API_KEY`, so it can target a compatible provider rather than only OpenAI's hosted endpoint.

### Tavily API

Provides two agent tools:

- `searchWeb`: advanced web search with an answer, raw Markdown content, and images
- `scrapUrl`: extracts content from a supplied URL

### Langfuse API

Records agent tracing and observability data. It is configured through the Langfuse base URL, public key, secret key, and environment.

## Development Commands

| Command | Purpose |
| --- | --- |
| `pnpm dev` | Run all workspace development scripts in parallel |
| `pnpm --filter api dev` | Run the API in watch mode on port 8000 |
| `pnpm --filter platform dev` | Run the frontend on port 3000 |
| `pnpm --filter platform build` | Build the frontend |
| `pnpm --filter api build` | Compile the API with TypeScript |
| `pnpm --filter @devscale/agent exec tsc --noEmit` | Type-check the shared agent package |
| `pnpm --filter @devscale/agent runner:dev` | Exercise the agent without the UI or API |
| `pnpm --filter platform generate-routes` | Regenerate the TanStack route tree |
| `pnpm --filter api db:generate` | Generate Prisma Client |
| `pnpm --filter api db:migrate` | Create/apply a development migration |
| `pnpm --filter api db:studio` | Open Prisma Studio |

There is currently no configured automated test, lint, or formatter command. The platform build and agent type-check pass. The API build currently fails because `prisma.config.ts` is included outside its configured TypeScript `rootDir` of `src`.

## Current Limitations

- The assistant has no production-grade medical safety prompt or clinical validation.
- Authentication and user accounts are not implemented.
- All requests use the same hardcoded conversation session.
- API request validation and explicit error responses are not yet implemented.
- Frontend API URLs are hardcoded to `http://localhost:8000`.
- There is no automated test suite.
