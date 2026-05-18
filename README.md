# AI Resume Analyzer

An AI-powered tool that analyzes your resume against a job description and gives you a match score, missing keywords, and specific rewrite suggestions — so you know exactly what to fix before applying.

## Live Demo
[AI Resume Analyzer](https://resume-matcher--gautamrajput377.replit.app/)

## Features

- **Resume Upload** — Upload your resume as a PDF, DOCX, DOC, or TXT file. Text is extracted automatically.
- **Match Score** — Get a 0–100 score showing how well your resume fits the job description.
- **Keyword Analysis** — See which important keywords from the job description are present in your resume and which are missing.
- **Rewrite Suggestions** — Receive section-by-section rewrite advice with specific improvements.
- **Strengths & Weaknesses** — Understand what your resume does well and where it falls short for the role.
- **Analysis History** — All past analyses are saved so you can track improvements over time.
- **Usage Stats** — Dashboard showing total analyses, average score, and high/low score counts.

## Tech Stack

- **Frontend** — React, Vite, TypeScript, Tailwind CSS, shadcn/ui, TanStack Query, Wouter
- **Backend** — Express 5, Node.js, TypeScript
- **Database** — PostgreSQL with Drizzle ORM
- **AI** — OpenAI GPT via Replit AI Integrations (no API key required)
- **File Parsing** — pdf-parse (PDF), Mammoth (DOCX), native (TXT)
- **Monorepo** — pnpm workspaces

## Project Structure

```
├── artifacts/
│   ├── api-server/          # Express API backend
│   └── resume-analyzer/     # React frontend
├── lib/
│   ├── api-spec/            # OpenAPI spec (source of truth)
│   ├── api-client-react/    # Auto-generated React Query hooks
│   ├── api-zod/             # Auto-generated Zod validation schemas
│   ├── db/                  # PostgreSQL schema + Drizzle client
│   └── integrations-openai-ai-server/  # OpenAI client wrapper
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/resume/extract-text` | Upload a resume file and extract its text |
| POST | `/api/resume/analyze` | Analyze resume text against a job description |
| GET | `/api/resume/analyses` | List all past analyses |
| GET | `/api/resume/analyses/:id` | Get a specific analysis |
| GET | `/api/resume/stats` | Get usage statistics |

## Getting Started

### Prerequisites

- Node.js 24+
- pnpm
- PostgreSQL database

### Setup

```bash
# Install dependencies
pnpm install

# Set required environment variables
DATABASE_URL=your_postgres_connection_string
AI_INTEGRATIONS_OPENAI_BASE_URL=your_openai_base_url
AI_INTEGRATIONS_OPENAI_API_KEY=your_openai_api_key

# Push the database schema
pnpm --filter @workspace/db run push

# Start the API server (port 8080)
pnpm --filter @workspace/api-server run dev

# Start the frontend (separate terminal)
pnpm --filter @workspace/resume-analyzer run dev
```

### Useful Commands

```bash
# Regenerate API hooks and Zod schemas from the OpenAPI spec
pnpm --filter @workspace/api-spec run codegen

# Run full typecheck across all packages
pnpm run typecheck

# Build all packages
pnpm run build
```

## How It Works

1. **Upload** your resume (PDF, DOCX, or TXT) — the backend extracts the text using `pdf-parse` or `mammoth`.
2. **Paste** the job description you're targeting.
3. **Analyze** — the backend sends both to GPT with a structured prompt and parses the JSON response.
4. **Results** — the analysis is saved to PostgreSQL and you're redirected to a detailed results page.

## Screenshots

**Home — Upload & Input**

Upload your resume file or paste the text directly. Add the job description on the right.

**Results — Match Analysis**

Prominent match score gauge, color-coded keyword badges, rewrite suggestions with specific guidance, and strengths/weaknesses breakdown.

**History — Past Analyses**

Stats dashboard with all previous analyses listed for comparison.
