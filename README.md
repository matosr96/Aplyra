# Aplyra

> **Generador y gestor de currículums optimizados para ATS.**
> Plataforma que toma un CV base y una descripción de oferta laboral, y produce una versión optimizada del CV manteniendo la veracidad absoluta de la experiencia declarada.

La especificación técnica completa está en [`APLYRA_SPEC.md`](./APLYRA_SPEC.md).

---

## Tabla de contenido

1. [Stack](#stack)
2. [Arquitectura](#arquitectura)
3. [Estructura del monorepo](#estructura-del-monorepo)
4. [Setup local](#setup-local)
5. [Scripts](#scripts)
6. [SOLID en este código](#solid-en-este-código)
7. [Historia arquitectónica (commits)](#historia-arquitectónica-commits)
8. [Tests y cobertura](#tests-y-cobertura)
9. [Endpoints HTTP](#endpoints-http)
10. [Convenciones](#convenciones)
11. [Criterios de aceptación cubiertos](#criterios-de-aceptación-cubiertos)

---

## Stack

| Capa           | Tecnología                                                               |
| -------------- | ------------------------------------------------------------------------ |
| **Monorepo**   | Turborepo 2 + pnpm 10 (workspaces)                                       |
| **Backend**    | Node 20 · TypeScript 5 · Fastify 5 · MongoDB 7 (driver oficial) · Vitest |
| **AI**         | OpenAI SDK (primario) · Google Gemini SDK (alternativo, intercambiable)  |
| **Parsers**    | `pdf-parse` (PDF) · `mammoth` (DOCX)                                     |
| **PDF**        | Puppeteer (Chromium headless)                                            |
| **Auth**       | bcrypt (cost 10) + jsonwebtoken (HS256, 7d)                              |
| **Frontend**   | Next.js 14 (App Router) · TailwindCSS · UI minimal estilo shadcn         |
| **Validación** | zod (solo en `interfaces/http/schemas/`)                                 |

---

## Arquitectura

Hexagonal estricta (Ports & Adapters). Las **7 leyes** están en §4.1 de `APLYRA_SPEC.md`. La regla maestra: el dominio no conoce nada externo (ni HTTP, ni DB, ni IA, ni Node infra).

```
                 ┌───────────────────────────┐
                 │  DRIVING ADAPTERS          │
                 │  interfaces/http/          │
                 │  Fastify routes + ctrl     │
                 └──────────┬────────────────┘
                            │
                 ┌──────────▼────────────────┐
                 │  APPLICATION               │
                 │  application/              │
                 │  use-cases + ports         │
                 └──────────┬────────────────┘
                            │
                 ┌──────────▼────────────────┐
                 │  DOMAIN (núcleo)           │
                 │  domain/                   │
                 │  entities + VOs + services │
                 │  + errors                  │
                 └──────────┬────────────────┘
                            │  (vía puertos)
    ┌──────────┬────────────┼────────────┬──────────┐
    ▼          ▼            ▼            ▼          ▼
┌─────────┐┌─────────┐┌──────────┐┌──────────┐┌─────────┐
│Mongo    ││OpenAI / ││PDF Parser││ Puppeteer││ Bcrypt  │
│Reposito ││ Gemini  ││ + DOCX   ││ PDF Gen  ││  + JWT  │
│         ││         ││  Parser  ││          ││         │
└─────────┘└─────────┘└──────────┘└──────────┘└─────────┘
                  DRIVEN ADAPTERS · infrastructure/
```

**Verificación arquitectónica:**

- `domain/` no importa de `application/`, `infrastructure/`, ni `interfaces/`. ESLint enforced (`packages/eslint-config/backend.js`).
- `application/` no importa de `infrastructure/` ni `interfaces/`. ESLint enforced.
- El composition root (`apps/backend/src/shared/container.ts`) es el único lugar donde se instancian adaptadores concretos.

**Test arquitectónico** (§4.2):

> _"Si cambio MongoDB por PostgreSQL, ¿cuántos archivos toco?"_ — Solo `infrastructure/persistence/` + 1 línea en `container.ts`.
>
> _"Si cambio OpenAI por Gemini, ¿cuántos archivos toco?"_ — Ya hay un puerto y dos adaptadores. Cambiar es un único `if (env.AI_PROVIDER === 'gemini')` en `container.ts`. Demostrado en commit `9b5a982`.

---

## Estructura del monorepo

```
aplyra/
├── apps/
│   ├── backend/                  Fastify · hexagonal
│   └── frontend/                 Next.js 14
├── packages/
│   ├── shared-types/             DTOs compartidos backend ↔ frontend
│   ├── eslint-config/            ESLint con bans de imports en domain/
│   └── tsconfig/                 tsconfigs base reutilizables
├── docker-compose.yml            MongoDB 7 local
├── turbo.json                    Pipeline de Turborepo
└── pnpm-workspace.yaml
```

### Backend (`apps/backend/src/`)

```
domain/                NÚCLEO — pure TypeScript, cero deps externas
├── entities/          Usuario, Curriculum, OfertaTrabajo, AnalisisMatch, CurriculumOptimizado
├── value-objects/     Email, Password, MatchScore, EntityId, ContenidoCV, ...
├── services/          ExtractorKeywords, CalculadorMatch, ValidadorIntegridadCV
└── errors/            DomainError + 12 subclases

application/           ORQUESTACIÓN — depende de domain
├── ports/             9 interfaces (driven ports)
├── use-cases/         13 casos de uso
├── policies/          asegurarPropietario (helper de autorización)
└── errors/            FormatoNoSoportadoError

infrastructure/        ADAPTADORES — implementa ports, conoce tecnologías
├── persistence/
│   ├── mongodb/       MongoClient + 4 repos + mappers
│   └── in-memory/     repos para tests
├── ai/
│   ├── openai/        OpenAIProvider
│   ├── gemini/        GeminiProvider
│   └── ContenidoCVCodec.ts  (codec compartido entre los dos)
├── parsers/           PDFCVParser, DOCXCVParser, CVParserFacade
├── pdf-generation/    PuppeteerPDFGenerator + template HTML
└── security/          BcryptPasswordHasher, JWTTokenGenerator

interfaces/            ADAPTADORES DE ENTRADA
└── http/
    ├── server.ts          Bootstrap Fastify + buildApp
    ├── controllers/       Auth, Curriculum, Oferta, Optimizacion (delgados)
    ├── routes/            Cableo de rutas con preHandler de auth
    ├── middlewares/       errorHandler (DomainError → HTTP) + authMiddleware
    ├── schemas/           Validación zod
    ├── presenters/        Entidad → JSON
    └── dto/               DTO → CrearCurriculumInput

shared/
├── config/env.ts      Validación de env con zod
└── container.ts       Composition root (DI)
```

---

## Setup local

### Requisitos

- Node 20+ (`nvm use` lee `.nvmrc`)
- pnpm 10+
- Docker (para MongoDB local)
- Una API key de OpenAI **o** Gemini para `pnpm dev` con generación real (los tests usan fakes)

### Pasos

```bash
git clone <repo>
cd aplyra
pnpm install                   # instala todo el monorepo
cp apps/backend/.env.example  apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local
# editar apps/backend/.env y poner OPENAI_API_KEY (o cambiar AI_PROVIDER=gemini + GEMINI_API_KEY)
docker compose up -d           # MongoDB en localhost:27017
pnpm dev                       # backend → :3001, frontend → :3000
```

Abre `http://localhost:3000` y entra al flujo: **Crear cuenta → Crear CV → Optimizar → Descargar PDF**.

---

## Scripts

| Comando                              | Descripción                                                                       |
| ------------------------------------ | --------------------------------------------------------------------------------- |
| `pnpm dev`                           | Levanta backend + frontend con Turbo                                              |
| `pnpm build`                         | Build de todo el monorepo (con caché)                                             |
| `pnpm test`                          | Todos los tests (171)                                                             |
| `pnpm test:unit`                     | Solo unit (109 — dominio puro)                                                    |
| `pnpm test:integration`              | Solo integration (56 — casos de uso + adaptadores reales contra Mongo en memoria) |
| `pnpm test:e2e`                      | E2E HTTP (6 — Fastify `inject`)                                                   |
| `pnpm lint`                          | ESLint en los 3 paquetes con código                                               |
| `pnpm type-check`                    | tsc --noEmit en todos                                                             |
| `pnpm format`                        | Prettier                                                                          |
| `pnpm --filter @aplyra/backend dev`  | Solo backend                                                                      |
| `pnpm --filter @aplyra/frontend dev` | Solo frontend                                                                     |

---

## SOLID en este código

Cada principio con un archivo concreto del repo como ejemplo.

### SRP — Single Responsibility Principle

**Ejemplo:** [`apps/backend/src/domain/services/CalculadorMatch.ts`](apps/backend/src/domain/services/CalculadorMatch.ts) solo calcula el score. NO guarda, NO llama a IA, NO valida integridad. La extracción de keywords se delega a [`ExtractorKeywords`](apps/backend/src/domain/services/ExtractorKeywords.ts) y la validación de no-invención a [`ValidadorIntegridadCV`](apps/backend/src/domain/services/ValidadorIntegridadCV.ts).

### OCP — Open/Closed Principle

**Ejemplo:** Agregar un nuevo proveedor de IA no requiere tocar dominio ni casos de uso. Hay dos adaptadores que implementan el mismo puerto:

- [`infrastructure/ai/openai/OpenAIProvider.ts`](apps/backend/src/infrastructure/ai/openai/OpenAIProvider.ts)
- [`infrastructure/ai/gemini/GeminiProvider.ts`](apps/backend/src/infrastructure/ai/gemini/GeminiProvider.ts)

El cambio es una sola línea en [`shared/container.ts`](apps/backend/src/shared/container.ts) (`construirAIProvider`). Demostrado en el commit `9b5a982 feat(infra): add Gemini provider — demonstrates OCP`.

### LSP — Liskov Substitution Principle

**Ejemplo:** Cualquier implementación de [`AIProvider`](apps/backend/src/application/ports/AIProvider.ts) cumple el mismo contrato: recibe `OptimizarCVInput`, devuelve `Promise<ContenidoCV>`. `OpenAIProvider`, `GeminiProvider` y `FakeAIProvider` (tests) son intercambiables sin sorpresas: ninguna muta el input, ninguna lanza errores adicionales fuera del contrato.

### ISP — Interface Segregation Principle

**Ejemplo:** En vez de una mega-interfaz `IServicioCV`, hay 9 puertos pequeños en [`application/ports/`](apps/backend/src/application/ports/):
`UsuarioRepository`, `CurriculumRepository`, `OfertaTrabajoRepository`, `CurriculumOptimizadoRepository`, `AIProvider`, `CVParser`, `PDFGenerator`, `PasswordHasher`, `TokenGenerator`. Cada caso de uso depende solo de los que necesita (ej.: `RegistrarUsuario` solo conoce `UsuarioRepository` + `PasswordHasher`).

### DIP — Dependency Inversion Principle

**Ejemplo:** [`GenerarCurriculumOptimizado`](apps/backend/src/application/use-cases/GenerarCurriculumOptimizado.ts) (el corazón del sistema) recibe **8 abstracciones por constructor** y no conoce ninguna implementación concreta. El cableo se hace en `shared/container.ts`.

```typescript
// MAL (viola DIP):
class GenerarCurriculumOptimizado {
  private openai = new OpenAIProvider(...);
}

// BIEN (este código):
class GenerarCurriculumOptimizado {
  constructor(
    private readonly usuarios: UsuarioRepository,     // interfaz
    private readonly ai: AIProvider,                  // interfaz
    private readonly calculador: CalculadorMatch,
    private readonly validador: ValidadorDeIntegridad,
    // ...
  ) {}
}
```

---

## Historia arquitectónica (commits)

El historial de Git cuenta la evolución del proyecto. Comando:

```bash
git log --oneline --reverse
```

### Fase 0 — Setup

- `chore(setup): initialize monorepo with turborepo, fastify, nextjs and hexagonal scaffolding`

### Fase 1 — Dominio puro (8 commits, 109 tests unit)

- `feat(domain): add domain error hierarchy with DomainError base`
- `feat(domain): add basic value objects (Email, Password, MatchScore, EntityId)`
- `feat(domain): add structured value objects`
- `feat(domain): add Usuario entity with usage limit and month reset`
- `feat(domain): add Curriculum entity with completeness validation`
- `feat(domain): add OfertaTrabajo, AnalisisMatch, CurriculumOptimizado`
- `feat(domain): add domain services (extractor, match calculator, integrity validator)`
- `style(domain): use type-only imports for type-only references`

### Fase 2 — Aplicación (5 commits, +31 tests integration)

- `feat(application): add driven ports (repositories and providers)`
- `feat(infra): add in-memory repositories and test fakes`
- `feat(application): add auth use cases (RegistrarUsuario, AutenticarUsuario)`
- `feat(application): add CV use cases (SubirCurriculum, CrearCurriculumManual)`
- `feat(application): add oferta and match analysis use cases`
- `feat(application): add optimization, history, PDF download and usage limit`

### Fase 3 — Infraestructura real (6 commits)

- `feat(infra): add MongoDB client and repositories with mappers`
- `feat(infra): add bcrypt password hasher and JWT token generator`
- `feat(infra): add PDF and DOCX parsers with shared heuristics`
- `feat(infra): add Puppeteer PDF generator with HTML template`
- `feat(infra): add OpenAI provider with structured JSON prompt`
- `feat(infra): add Gemini provider — demonstrates OCP` ← **Este commit no toca dominio ni casos de uso**

### Fase 4 — HTTP (2 commits, +6 tests e2e)

- `feat(http): wire all REST endpoints with auth, error handling and DI`
- `test(e2e): add full flow test (register → login → CV → oferta → generar → PDF)`

### Fase 5 — Frontend (1 commit)

- `feat(frontend): build full UI for auth, CV mgmt, optimization and history`

### Fase 6 — Refactor (6 commits explícitos)

- `refactor(domain): replace EntityId static subscript access with module helpers`
- `refactor(application): extract asegurarPropietario policy used by 5 use cases`
- `refactor(infra): unify ContenidoCV JSON serialization in ContenidoCVCodec`
- `refactor(http): replace manual JWT in /auth/me with ObtenerUsuarioActual use case`
- `refactor(http): extract Curriculum and CurriculumOptimizado presenters from controllers`
- `refactor(frontend): extract descargarPDFOptimizado helper and useApiError hook`

Cada `refactor:` mejora claridad **sin cambiar el comportamiento externo** (los 171 tests pasan en cada uno) — la definición de refactor de Fowler.

---

## Tests y cobertura

```bash
pnpm test               # 171 tests, ~5s
pnpm exec vitest run --coverage  # corre dentro de apps/backend
```

| Capa                                         | Cobertura |
| -------------------------------------------- | --------- |
| `domain/errors`                              | 100%      |
| `domain/services`                            | 100%      |
| `domain/entities`                            | 98.84%    |
| `domain/value-objects`                       | 97.32%    |
| `application/use-cases`                      | ~100%     |
| `infrastructure/security`                    | 100%      |
| `infrastructure/ai/{openai,gemini}`          | 100%      |
| `infrastructure/persistence/mongodb/mappers` | 100%      |
| `infrastructure/persistence/mongodb` (repos) | 92.7%     |
| `interfaces/http/routes,schemas`             | 100%      |

**Pirámide:**

- 109 unit (dominio puro, sin mocks)
- 56 integration (casos de uso con InMemory repos + fakes; mappers Mongo contra `mongodb-memory-server`; Puppeteer real generando PDF)
- 6 e2e (Fastify `inject`, flujo completo register → login → CV → oferta → generar → PDF)

---

## Endpoints HTTP

Todos bajo prefijo `/api/v1`.

### Públicos

| Método | Ruta             | Descripción                  |
| ------ | ---------------- | ---------------------------- |
| GET    | `/health`        | Healthcheck                  |
| POST   | `/auth/register` | Registrar usuario            |
| POST   | `/auth/login`    | Iniciar sesión, devuelve JWT |

### Autenticados (header `Authorization: Bearer <jwt>`)

| Método | Ruta                   | Descripción                               |
| ------ | ---------------------- | ----------------------------------------- |
| GET    | `/auth/me`             | Datos del usuario actual                  |
| POST   | `/curriculums`         | Crear CV manual (JSON)                    |
| POST   | `/curriculums/upload`  | Subir CV (multipart, PDF o DOCX)          |
| GET    | `/curriculums`         | Listar CVs                                |
| GET    | `/curriculums/:id`     | Detalle                                   |
| DELETE | `/curriculums/:id`     | Eliminar                                  |
| POST   | `/ofertas`             | Registrar oferta laboral                  |
| GET    | `/ofertas`             | Listar                                    |
| POST   | `/optimizar/analizar`  | Score y keywords antes de optimizar       |
| POST   | `/optimizar/generar`   | Generar CV optimizado (consume 1 crédito) |
| GET    | `/optimizar/historial` | Lista de optimizaciones                   |
| GET    | `/optimizar/:id`       | Detalle                                   |
| GET    | `/optimizar/:id/pdf`   | Descargar PDF                             |
| GET    | `/usuarios/limite-uso` | Cuántas optimizaciones quedan este mes    |

### Mapeo de errores (errorHandler)

| Error de dominio                                                                                                                   | Status |
| ---------------------------------------------------------------------------------------------------------------------------------- | ------ |
| `EmailInvalidoError`, `PasswordInvalidaError`, `OfertaInsuficienteError`, `IdInvalidoError`, `FormatoNoSoportadoError`, `ZodError` | 400    |
| `CredencialesInvalidasError`                                                                                                       | 401    |
| `NoAutorizadoError`, `LimiteUsoExcedidoError`                                                                                      | 403    |
| `*NoEncontradoError`                                                                                                               | 404    |
| `EmailYaRegistradoError`                                                                                                           | 409    |
| `CurriculumInvalidoError`                                                                                                          | 422    |
| Cualquier otro                                                                                                                     | 500    |

---

## Convenciones

- **Commits:** [Conventional Commits](https://www.conventionalcommits.org/) (validado por `commitlint` en `commit-msg` hook).
- **Lint-staged:** Prettier corre en `pre-commit` sobre los archivos staged.
- **CI:** GitHub Actions corre typecheck + lint + test + build en cada PR.
- **Nomenclatura** (§13.1): entidades/VOs/casos de uso en español. Puertos en inglés con sufijo de rol.
- **Funciones:** ≤20 líneas, ≤3 parámetros, sin flags booleanas.

---

## Criterios de aceptación cubiertos

§18 de la spec.

### 18.1 Funcionales

- ✅ Registro/login con JWT
- ✅ Crear CV manual + subir PDF/DOCX (parser real)
- ✅ Pegado de oferta + análisis previo (score + keywords)
- ✅ Generación de CV optimizado con IA (OpenAI o Gemini)
- ✅ Detección y rechazo de invenciones de la IA (`ValidadorIntegridadCV` → HTTP 422)
- ✅ Rechazo de ofertas <100 palabras (HTTP 400)
- ✅ Límite mensual respetado (HTTP 403)
- ✅ Descarga PDF (Puppeteer)
- ✅ Historial

### 18.2 Arquitectónicos

- ✅ `domain/` no importa fuera de `domain/` (lint + grep)
- ✅ Casos de uso no importan clases concretas de `infrastructure/`
- ✅ Puertos en `application/ports/`
- ✅ Puerto con 2 adaptadores: `AIProvider` → OpenAI + Gemini
- ✅ Composition root único: `shared/container.ts`
- ✅ Controllers sin lógica de negocio (delgados, parse → use case → presenter)
- ✅ Errores de dominio sin status HTTP

### 18.3 SOLID documentado

- ✅ Cada principio con archivo/clase específica (sección [SOLID en este código](#solid-en-este-código))
- ✅ Commit `9b5a982` ilustra OCP

### 18.4 Clean Code

- ✅ ESLint + Prettier verdes
- ✅ Sin código comentado
- ✅ Funciones cortas

### 18.5 Tests

- ✅ Cobertura de dominio >90% (97-100% por subcarpeta)
- ✅ Cobertura de casos de uso ~100%
- ✅ 1 test e2e del flujo completo
- ✅ Todos los tests pasan en CI

### 18.6 Refactor visible

- ✅ 6 commits `refactor:` (ver [Historia arquitectónica](#historia-arquitectónica-commits))
- ✅ Cada uno mejora claridad sin cambiar comportamiento (171 tests verdes)
- ✅ README narra la evolución arquitectónica

### 18.7 Entrega

- ✅ Repositorio con README completo
- ✅ Diagrama del hexágono incluido (este README)
- ✅ Instrucciones claras de setup local
- ⏳ Video corto / GIF demostrativo (TODO)
- ⏳ Deploy (recomendado, opcional)
