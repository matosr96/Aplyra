# Aplyra

> **ATS-optimized resume generator and analyzer for any career field.**
> A web platform that takes a candidate's base CV and a job description, and produces an optimized version of the CV — without inventing experience the candidate doesn't have.

Aplyra is a TypeScript monorepo (Turborepo + pnpm) built around a strict hexagonal backend (Fastify + MongoDB) and a Next.js 14 frontend. The AI layer is provider-agnostic: OpenAI and Google Gemini are two interchangeable implementations of the same four ports, swappable with a single environment variable.

The full functional spec (in Spanish) lives in [`APLYRA_SPEC.md`](./APLYRA_SPEC.md).

---

## Why

Most resume builders either (a) regurgitate the candidate's content into a template, or (b) over-promise — letting the LLM "improve" the resume by inventing skills, dates, or accomplishments. The first is useless; the second is a liability the candidate has to spot before an interview destroys their credibility.

Aplyra is designed around two constraints:

1. **No invention.** A domain service (`ValidadorIntegridadCV`) compares the optimized CV against the original and rejects any output that introduces facts not present in the source. The HTTP layer translates that into a `422 Unprocessable Entity` — the request fails loudly instead of producing a subtly fabricated resume.
2. **Domain-agnostic.** Prompts and copy don't assume the candidate is a software engineer. The same flow works for nurses, marketers, tradespeople, salespeople, administrators, or any other role. This is intentional — the academic spec called for software CVs only; the product is broader.

A secondary goal was to keep the LLM bill bounded: when a user analyzes a second job offer similar enough to a previous one, the system reuses the prior analysis instead of re-calling the model.

---

## Highlights

- **Strict hexagonal architecture** with ESLint-enforced import bans — `domain/` cannot import anything outside itself, `application/` cannot reach `infrastructure/`. Swapping MongoDB for PostgreSQL touches one folder plus one line in the composition root.
- **Two AI providers behind four ports.** `AIProvider`, `AnalizadorMatchIA`, `AsesorMatchIA`, and `CVTextExtractor` each have OpenAI and Gemini implementations. Changing provider is one env var (`AI_PROVIDER=openai|gemini`). Open/Closed demonstrated in commit [`9b5a982`](#engineering-decisions-worth-a-look).
- **Two-step match analysis.** First pass extracts keywords and computes a match score; second pass produces strategic advice — verdict, evidence-backed strengths, critical gaps with mitigation, ATS risks, prioritized action plan, transferable skills, likely interview questions, narrative hook.
- **Similarity-cached analysis.** Each analysis is persisted with a SHA-256 hash of the canonical CV. If the user analyzes a second offer with Jaccard similarity ≥ 0.6 on extracted keywords (within 30 days) **and** the CV hash matches, the prior result is reused — no LLM call. If the CV changes, the hash invalidates all prior caches automatically.
- **AI hallucination guard.** Optimized CV is validated against the original before being returned. Invented facts → HTTP 422, not a corrupted resume.
- **243 tests** across unit (pure domain + AI codecs + crypto), integration (use cases with in-memory repos + real Mongo via `mongodb-memory-server` + real Puppeteer), and e2e (full HTTP flow via Fastify `inject`).
- **PDF in/out.** Upload PDF or DOCX via `pdf-parse` / `mammoth`, generate optimized PDF via headless Chromium (Puppeteer) with an HTML template.
- **Google Sign-In + email/password** with JWT (HS256, 7-day expiry, bcrypt cost 10).

---

## Tech stack

| Layer      | Choice                                                                        |
| ---------- | ----------------------------------------------------------------------------- |
| Monorepo   | Turborepo 2, pnpm 10 workspaces                                               |
| Backend    | Node 20, TypeScript 5, Fastify 5, MongoDB 7 (official driver), Vitest         |
| AI         | OpenAI SDK (primary), Google Gemini SDK (alternative, swappable)              |
| Parsing    | `pdf-parse` (PDF), `mammoth` (DOCX), AI-assisted text extraction as fallback  |
| PDF output | Puppeteer (headless Chromium) + HTML template                                 |
| Auth       | bcrypt (cost 10) + jsonwebtoken (HS256, 7d), Google OAuth verifier            |
| Frontend   | Next.js 14 (App Router), TailwindCSS, shadcn-style components                 |
| Validation | zod (only at the HTTP boundary, in `interfaces/http/schemas/`)                |
| Tooling    | ESLint with custom import-ban rules, Prettier, husky, commitlint, lint-staged |
| CI         | GitHub Actions (typecheck + lint + test + build per PR)                       |

---

## Architecture

Ports & Adapters, with seven rules enforced (full list in §4.1 of the spec). The master rule: the domain knows nothing external — no HTTP, no DB, no AI, no Node infrastructure.

```
                 ┌───────────────────────────┐
                 │  DRIVING ADAPTERS         │
                 │  interfaces/http/         │
                 │  Fastify routes + ctrl    │
                 └──────────┬────────────────┘
                            │
                 ┌──────────▼────────────────┐
                 │  APPLICATION              │
                 │  application/             │
                 │  use cases + ports        │
                 └──────────┬────────────────┘
                            │
                 ┌──────────▼────────────────┐
                 │  DOMAIN (core)            │
                 │  domain/                  │
                 │  entities + VOs +         │
                 │  services + errors        │
                 └──────────┬────────────────┘
                            │  (via ports)
    ┌──────────┬────────────┼────────────┬──────────┐
    ▼          ▼            ▼            ▼          ▼
┌─────────┐┌─────────┐┌──────────┐┌──────────┐┌─────────┐
│ Mongo   ││OpenAI / ││PDF/DOCX  ││Puppeteer ││ Bcrypt  │
│ repos   ││ Gemini  ││ parsers  ││PDF gen   ││ + JWT   │
└─────────┘└─────────┘└──────────┘└──────────┘└─────────┘
                  DRIVEN ADAPTERS · infrastructure/
```

Verification:

- `domain/` does not import from `application/`, `infrastructure/`, or `interfaces/`. **ESLint-enforced** (`packages/eslint-config/backend.js`).
- `application/` does not import from `infrastructure/` or `interfaces/`. ESLint-enforced.
- The composition root (`apps/backend/src/shared/container.ts`) is the only place concrete adapters are instantiated.

The architectural smoke tests from the spec (§4.2):

> _"If I replace MongoDB with PostgreSQL, how many files do I touch?"_ — Only `infrastructure/persistence/` + one line in `container.ts`.
> _"If I replace OpenAI with Gemini, how many files do I touch?"_ — Zero in domain or application. One `if (env.AI_PROVIDER === 'gemini')` block in `container.ts`. Demonstrated by commit `9b5a982`.

### Project layout

```
aplyra/
├── apps/
│   ├── backend/                  Fastify + hexagonal
│   │   └── src/
│   │       ├── domain/           Pure TS, zero external deps
│   │       │   ├── entities/         Usuario, Curriculum, OfertaTrabajo,
│   │       │   │                     AnalisisMatch, CurriculumOptimizado,
│   │       │   │                     RegistroAnalisisMatch
│   │       │   ├── value-objects/    Email, Password, MatchScore, EntityId,
│   │       │   │                     ContenidoCV, ...
│   │       │   ├── services/         ExtractorKeywords, CalculadorMatch,
│   │       │   │                     CalculadorSimilitudOfertas,
│   │       │   │                     ValidadorIntegridadCV
│   │       │   └── errors/           DomainError + 12 subclasses
│   │       ├── application/      Orchestration — depends on domain only
│   │       │   ├── ports/            15 driven-port interfaces
│   │       │   ├── use-cases/        15 use cases
│   │       │   ├── policies/         asegurarPropietario (authz helper)
│   │       │   └── errors/           FormatoNoSoportadoError
│   │       ├── infrastructure/   Adapters — implement ports
│   │       │   ├── persistence/
│   │       │   │   ├── mongodb/        Mongo repos + mappers
│   │       │   │   └── in-memory/      Test fakes
│   │       │   ├── ai/
│   │       │   │   ├── openai/         4 adapters
│   │       │   │   ├── gemini/         4 adapters
│   │       │   │   ├── prompt*.ts      Domain-agnostic prompts
│   │       │   │   └── *Codec.ts       JSON sanitizers shared across providers
│   │       │   ├── parsers/            PDF + DOCX + AI fallback
│   │       │   ├── pdf-generation/     Puppeteer + HTML template
│   │       │   └── security/           bcrypt, JWT, SHA-256
│   │       ├── interfaces/http/  Driving adapters
│   │       │   ├── controllers/        Thin: parse → use case → presenter
│   │       │   ├── routes/             Wiring with auth preHandler
│   │       │   ├── middlewares/        errorHandler + authMiddleware
│   │       │   ├── schemas/            zod validators
│   │       │   ├── presenters/         Entity → JSON
│   │       │   └── dto/                DTO → use-case input
│   │       └── shared/
│   │           ├── config/env.ts       zod-validated env
│   │           └── container.ts        Composition root (DI)
│   └── frontend/                  Next.js 14 App Router + Tailwind
├── packages/
│   ├── shared-types/             DTOs shared backend ↔ frontend
│   ├── eslint-config/            ESLint with domain-import bans
│   └── tsconfig/                 Base tsconfigs
├── docker-compose.yml            MongoDB 7 for local dev
├── turbo.json                    Turborepo pipeline
└── pnpm-workspace.yaml
```

---

## Engineering decisions worth a look

A short tour of choices that aren't obvious from the code alone.

### 1. ESLint is the architecture test

The "domain knows nothing" rule is easy to claim and hard to keep. We don't rely on convention — `packages/eslint-config/backend.js` declares `no-restricted-imports` rules that fail the build if `domain/` imports from `application/`, `infrastructure/`, or `interfaces/`, and similarly for `application/` reaching into infrastructure. Adding a new layer means adding a rule, not writing a memo.

### 2. Two AI providers, four ports, one env var

The temptation with LLM code is to scatter `OpenAI` references through use cases. Instead, the AI surface is split into four narrow ports:

- `AIProvider` — generate an optimized CV
- `AnalizadorMatchIA` — keyword extraction + match score
- `AsesorMatchIA` — strategic advice (the second analysis step)
- `CVTextExtractor` — pull text out of a PDF/DOCX when the deterministic parser fails

Each has an OpenAI and a Gemini adapter (`apps/backend/src/infrastructure/ai/{openai,gemini}`). Both providers share JSON-sanitizing codecs so a malformed response from either is caught in the same place. Switching is `AI_PROVIDER=gemini` in the env. The commit that introduced Gemini (`9b5a982`) touches no domain code and no use case — that's the OCP claim made concrete.

### 3. Similarity cache instead of an LLM call

Re-analyzing similar offers is the obvious failure mode of an AI-powered tool: the same user, slightly different job, full price. The cache key is two things:

- **CV identity:** a canonical SHA-256 of the CV content. Mutate the CV and every prior analysis is invalidated automatically — no need for explicit cache busting.
- **Offer similarity:** Jaccard ≥ 0.6 over the extracted keywords of the prior offer, within a 30-day TTL.

Both happen in the use case (`AnalizarMatch`), not in the adapter, because reuse is a business rule, not an HTTP concern. The cache is implemented as a regular `RegistroAnalisisMatchRepository` port — the LLM doesn't know it exists.

### 4. Hallucination guard as a domain service

`ValidadorIntegridadCV` is a pure domain service: given the original `ContenidoCV` and the AI-generated one, it returns a result indicating whether the output introduces facts not present in the source. The use case rejects the response if validation fails, and the HTTP error handler maps the resulting `CurriculumInvalidoError` to **422**. The check lives in the domain because "the CV must not be falsified" is part of what the product _is_, not a quirk of any particular LLM.

### 5. Composition root is the only place that knows everything

`apps/backend/src/shared/container.ts` is the only file that imports concrete adapters. Use cases see ports; routes see use cases; the container is the seam where they meet. Reading this one file tells you the full dependency graph of the system without grep.

### 6. Prompts are domain-agnostic on purpose

The academic spec scoped the product to software-engineering CVs. The prompts in `infrastructure/ai/prompt*.ts` are intentionally written without that assumption — a nurse, a chef, or a sales manager can use the same flow. The frontend copy follows suit. This was a deliberate scope expansion documented in the project memory; reverting would be one prompt file.

---

## Build

### Requirements

- Node 20+ (`nvm use` reads `.nvmrc`)
- pnpm 10+
- Docker (for local MongoDB)
- An OpenAI **or** Gemini API key for real generation (tests use fakes)

### Setup

```sh
git clone https://github.com/matosr96/Aplyra.git
cd Aplyra
pnpm install
cp apps/backend/.env.example  apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
# edit apps/backend/.env: set OPENAI_API_KEY (or AI_PROVIDER=gemini + GEMINI_API_KEY)
docker compose up -d                # MongoDB on localhost:27017
pnpm dev                            # backend → :8080, frontend → :4200
```

Open `http://localhost:4200` and walk through: **Sign up → Create CV → Optimize → Download PDF**.

### Scripts

| Command                              | What it does                                        |
| ------------------------------------ | --------------------------------------------------- |
| `pnpm dev`                           | Run backend + frontend together via Turborepo       |
| `pnpm build`                         | Build the whole monorepo (cached)                   |
| `pnpm test`                          | All 243 tests (~5s)                                 |
| `pnpm test:unit`                     | Pure domain + AI codecs + crypto                    |
| `pnpm test:integration`              | Use cases + adapters against in-memory Mongo        |
| `pnpm test:e2e`                      | Full HTTP flow via Fastify `inject`                 |
| `pnpm lint`                          | ESLint across all packages (incl. import-ban rules) |
| `pnpm type-check`                    | `tsc --noEmit`                                      |
| `pnpm --filter @aplyra/backend dev`  | Backend only                                        |
| `pnpm --filter @aplyra/frontend dev` | Frontend only                                       |

### HTTP surface

All endpoints under `/api/v1`. Public: `/health`, `/auth/register`, `/auth/login`, `/auth/google`. Authenticated (Bearer JWT): CV CRUD (`/curriculums*`), offer CRUD (`/ofertas`), match analysis (`/optimizar/analizar`), optimization (`/optimizar/generar`, costs 1 credit), history (`/optimizar/historial`, `/optimizar/:id`), PDF download (`/optimizar/:id/pdf`), usage limit (`/usuarios/limite-uso`).

Domain errors are mapped to HTTP status codes in a single middleware (`interfaces/http/middlewares/errorHandler.ts`) — domain errors themselves carry no HTTP knowledge.

---

## Test coverage

| Area                                         | Coverage |
| -------------------------------------------- | -------- |
| `domain/errors`                              | 100%     |
| `domain/services`                            | 100%     |
| `domain/entities`                            | ≥98%     |
| `domain/value-objects`                       | ≥97%     |
| `application/use-cases`                      | ~100%    |
| `infrastructure/security`                    | 100%     |
| `infrastructure/ai/{openai,gemini}` + codecs | 100%     |
| `infrastructure/persistence/mongodb/mappers` | 100%     |
| `infrastructure/persistence/mongodb` (repos) | ≥92%     |
| `interfaces/http/{routes,schemas}`           | 100%     |

Pyramid: unit (pure domain + AI codecs + canonical hashing), integration (use cases + real Mongo via `mongodb-memory-server` + real Puppeteer generating a PDF), e2e (full register → login → upload CV → analyze offer → generate → download PDF).

---

## Roadmap

- [x] Hexagonal backend (domain, application, infrastructure, interfaces)
- [x] MongoDB persistence with mappers and integration tests
- [x] OpenAI integration with structured JSON output
- [x] Gemini integration (OCP demonstration)
- [x] PDF / DOCX parsing with AI fallback
- [x] Puppeteer PDF generation
- [x] JWT + bcrypt auth
- [x] Google Sign-In
- [x] Two-step match analysis with strategic advice
- [x] Similarity-cached analysis (Jaccard + SHA-256)
- [x] AI hallucination guard (HTTP 422)
- [x] Frontend (auth, CV, offer, optimization, history, PDF)
- [x] 243 tests, CI green
- [ ] Production deploy
- [ ] Demo video / GIF
- [ ] Rate limiting at the HTTP layer
- [ ] Observability (structured logs + traces)

---

## Conventions

- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/), enforced by `commitlint` on the `commit-msg` hook.
- **Pre-commit:** Prettier runs via `lint-staged` on staged files.
- **CI:** GitHub Actions runs typecheck + lint + test + build on every PR.
- **Naming:** Spanish for entities, value objects, and use cases (the product is bilingual; the domain language is Spanish). Ports in English with a role suffix. Code comments and the public surface (this README, error messages, public APIs) in English.
- **Functions:** ≤20 lines, ≤3 parameters, no boolean flags.

---

## License

Personal / portfolio project. Not yet licensed for redistribution.

---

Built by **Edgar Matos** — [github.com/matosr96](https://github.com/matosr96)
