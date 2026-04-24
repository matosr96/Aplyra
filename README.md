# Aplyra

> Generador y gestor de currículums optimizados para ATS.

Plataforma web que toma un CV base y una descripción de oferta laboral, y produce una versión optimizada del CV para maximizar la probabilidad de pasar filtros automáticos (Applicant Tracking Systems), manteniendo la veracidad de la experiencia declarada.

La especificación técnica completa está en [`APLYRA_SPEC.md`](./APLYRA_SPEC.md).

## Stack

- **Backend:** Node.js 20+, TypeScript, Fastify, MongoDB, OpenAI/Gemini, Vitest
- **Frontend:** Next.js 14 (App Router), TailwindCSS, shadcn/ui
- **Monorepo:** Turborepo + pnpm workspaces
- **Arquitectura:** Hexagonal (Ports & Adapters) — ver §4 de la spec

## Estructura

```
aplyra/
├── apps/
│   ├── backend/                  # API Fastify (hexagonal)
│   └── frontend/                 # Next.js 14
├── packages/
│   ├── shared-types/             # DTOs compartidos backend ↔ frontend
│   ├── eslint-config/            # ESLint config compartida
│   └── tsconfig/                 # tsconfigs base
├── docker-compose.yml            # MongoDB local
├── turbo.json                    # Pipeline de Turborepo
└── pnpm-workspace.yaml
```

## Requisitos

- Node.js 20+ (`nvm use` lee `.nvmrc`)
- pnpm 9+ (recomendado 10)
- Docker (para MongoDB local)

## Setup

```bash
pnpm install
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
docker compose up -d           # MongoDB en localhost:27017
pnpm dev                       # backend (3001) + frontend (3000) en paralelo
```

## Scripts útiles

| Comando                              | Descripción                           |
| ------------------------------------ | ------------------------------------- |
| `pnpm dev`                           | Levanta todos los apps con Turbo      |
| `pnpm build`                         | Build de todo el monorepo (con caché) |
| `pnpm test`                          | Tests de todos los workspaces         |
| `pnpm test:unit`                     | Solo tests unitarios                  |
| `pnpm test:integration`              | Solo tests de integración             |
| `pnpm test:e2e`                      | Tests end-to-end de HTTP              |
| `pnpm lint`                          | ESLint en todos los workspaces        |
| `pnpm type-check`                    | Verificación de tipos sin emitir      |
| `pnpm format`                        | Prettier sobre todo el repo           |
| `pnpm --filter @aplyra/backend dev`  | Solo backend                          |
| `pnpm --filter @aplyra/frontend dev` | Solo frontend                         |

## Convenciones

- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) (validado por commitlint)
- **Hooks:** Husky ejecuta lint-staged en pre-commit y commitlint en commit-msg
- **Arquitectura:** consultar §4 de la spec antes de cualquier cambio que toque `domain/` o `application/`

## Roadmap

Ver `APLYRA_SPEC.md §16` para el plan de implementación por fases.
