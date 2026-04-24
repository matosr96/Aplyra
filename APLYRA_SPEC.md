# Aplyra — Especificación Técnica Completa

> **Generador y gestor de currículums optimizados para ATS**
> Plataforma web que toma un CV base y una oferta de trabajo, y genera una versión optimizada del CV para maximizar la probabilidad de pasar filtros automáticos (Applicant Tracking Systems).

---

## Tabla de contenido

1. [Visión del producto](#1-visión-del-producto)
2. [Alcance del MVP](#2-alcance-del-mvp)
3. [Stack tecnológico](#3-stack-tecnológico)
4. [Arquitectura Hexagonal — Reglas no negociables](#4-arquitectura-hexagonal--reglas-no-negociables)
5. [Estructura de carpetas](#5-estructura-de-carpetas)
6. [Modelo de dominio](#6-modelo-de-dominio)
7. [Puertos (interfaces)](#7-puertos-interfaces)
8. [Casos de uso](#8-casos-de-uso)
9. [Adaptadores (infraestructura)](#9-adaptadores-infraestructura)
10. [API REST — Endpoints](#10-api-rest--endpoints)
11. [Frontend](#11-frontend)
12. [Aplicación de SOLID](#12-aplicación-de-solid)
13. [Clean Code — Convenciones](#13-clean-code--convenciones)
14. [Estrategia de Refactor y commits](#14-estrategia-de-refactor-y-commits)
15. [Testing](#15-testing)
16. [Plan de implementación por fases](#16-plan-de-implementación-por-fases)
17. [Variables de entorno](#17-variables-de-entorno)
18. [Criterios de aceptación](#18-criterios-de-aceptación)

---

## 1. Visión del producto

### 1.1 Problema

El 75% de los currículums enviados a empresas grandes nunca son leídos por un humano. Son filtrados automáticamente por sistemas ATS (Applicant Tracking Systems) que buscan palabras clave específicas de cada oferta. Los candidatos envían el mismo CV genérico a decenas de empresas y son rechazados sin explicación.

### 1.2 Solución

Aplyra recibe el CV actual del usuario y una descripción de oferta de trabajo, y genera una versión optimizada del CV que:

- Incluye las keywords detectadas en la oferta
- Reordena secciones según relevancia para el puesto
- Reescribe logros con verbos de acción y métricas cuantificables
- **Mantiene la veracidad**: nunca inventa experiencia que el usuario no haya declarado
- Entrega un PDF listo para enviar

### 1.3 Usuarios objetivo

- Profesionales en búsqueda activa de empleo
- Estudiantes universitarios en búsqueda de primer empleo o prácticas
- Freelancers que aplican frecuentemente a proyectos
- Mercado global (producto en español e inglés a mediano plazo)

### 1.4 Modelo de negocio (referencial para sustentación, no se implementa en MVP)

- Freemium: 1 optimización gratis
- Pago por uso: $5 USD por CV optimizado adicional
- Suscripción: $10-15 USD/mes ilimitado

---

## 2. Alcance del MVP

### 2.1 Funcionalidades incluidas

- Registro e inicio de sesión con email/contraseña
- Subida de CV en formato PDF o DOCX
- Creación de CV llenando formulario manual (opcional si subida falla)
- Pegado de descripción de oferta de trabajo
- Análisis de match entre CV y oferta (score 0-100, keywords encontradas/faltantes)
- Generación de CV optimizado con IA
- Historial de CVs optimizados por usuario
- Descarga de CV optimizado en PDF
- Límite de uso por usuario (regla de negocio, sin cobro real)

### 2.2 Funcionalidades explícitamente fuera del MVP

- Integración de pagos (Stripe, PayPal, etc.)
- Múltiples plantillas visuales de PDF
- Editor WYSIWYG del CV
- Carta de presentación generada
- Integración con LinkedIn
- Traducción automática multi-idioma
- Tracking de aplicaciones a empresas
- Dashboard con analytics

Estas quedan documentadas en el README como "roadmap v2".

---

## 3. Stack tecnológico

### 3.1 Backend

| Componente      | Tecnología                                                                                  |
| --------------- | ------------------------------------------------------------------------------------------- |
| Runtime         | Node.js 20+                                                                                 |
| Lenguaje        | TypeScript 5+                                                                               |
| Framework HTTP  | Fastify 4+                                                                                  |
| Base de datos   | MongoDB 7+                                                                                  |
| ODM             | Driver oficial de MongoDB (evitar Mongoose para mantener el dominio libre de acoplamientos) |
| Parser PDF      | `pdf-parse`                                                                                 |
| Parser DOCX     | `mammoth`                                                                                   |
| Generador PDF   | `puppeteer`                                                                                 |
| Proveedor IA    | OpenAI SDK (primario), Google Gemini SDK (alternativo)                                      |
| Hashing         | `bcrypt`                                                                                    |
| JWT             | `jsonwebtoken`                                                                              |
| Validación      | `zod` (solo en capa de interfaces/HTTP)                                                     |
| Testing         | `vitest` + `supertest`                                                                      |
| Package manager | `pnpm`                                                                                      |

### 3.2 Frontend

| Componente    | Tecnología                                            |
| ------------- | ----------------------------------------------------- |
| Framework     | Next.js 14+ (App Router)                              |
| Lenguaje      | TypeScript                                            |
| Estilos       | TailwindCSS                                           |
| UI Components | shadcn/ui                                             |
| HTTP client   | `fetch` nativo + wrapper propio                       |
| Estado        | React Context + hooks (no Redux, no Zustand para MVP) |
| Formularios   | `react-hook-form` + `zod`                             |
| Iconos        | `lucide-react`                                        |

### 3.3 Monorepo y tooling

| Componente         | Tecnología                                        |
| ------------------ | ------------------------------------------------- |
| Gestor de monorepo | Turborepo 2+                                      |
| Package manager    | pnpm 9+ con workspaces                            |
| Node engine        | 20+ (definido en `engines` del package.json raíz) |

**Por qué Turborepo + pnpm:**

- Caché inteligente de builds y tests (solo reconstruye lo que cambió)
- Ejecución paralela de tasks entre workspaces
- Comandos unificados desde la raíz (`pnpm dev`, `pnpm test`, `pnpm build`)
- pnpm workspaces evita duplicación de `node_modules` y garantiza deps consistentes
- Standard de facto en la comunidad TS en 2026

### 3.4 Herramientas de desarrollo

- ESLint + Prettier con configuración estricta (compartida entre workspaces vía paquete interno)
- Husky para pre-commit hooks
- Lint-staged
- Commitlint con Conventional Commits

---

## 4. Arquitectura Hexagonal — Reglas no negociables

La Arquitectura Hexagonal (Ports & Adapters) es **ley estricta** en este proyecto, no una guía. Cualquier violación debe ser refactorizada de inmediato.

### 4.1 Las 7 leyes

**Ley 1 — El dominio no conoce nada externo**

Los archivos en `domain/` NO pueden importar:

- Frameworks HTTP (Fastify, Express)
- Librerías de DB (MongoDB, Mongoose)
- SDKs de IA (OpenAI, Gemini)
- Librerías de parsing (pdf-parse, mammoth)
- Librerías de seguridad (bcrypt, jsonwebtoken)
- APIs de Node que impliquen infraestructura (`fs`, `path`, `http`)

**Ley 2 — La aplicación depende del dominio, nunca al revés**

`application/` puede importar de `domain/`. El contrario es una violación.

**Ley 3 — La aplicación define los puertos; la infraestructura los implementa**

Las interfaces de repositorios, proveedores de IA, parsers, etc. viven en `application/ports/`. La infraestructura solo implementa esas interfaces.

**Ley 4 — Los casos de uso dependen de abstracciones, nunca de implementaciones**

Un caso de uso importa `AIProvider` (interfaz), nunca `OpenAIProvider` (clase concreta). La inyección se hace en el composition root.

**Ley 5 — Los controladores HTTP son adaptadores delgados**

Un controller solo:

1. Recibe el HTTP request
2. Traduce a input del caso de uso
3. Llama al caso de uso
4. Traduce el output a HTTP response

Si un controller tiene un `if` que valida una regla de negocio, la regla está mal ubicada.

**Ley 6 — Las entidades del dominio protegen sus invariantes**

Un `Email` no se construye con cualquier string. Un `MatchScore` no puede estar fuera de 0-100. **Los objetos imposibles no deben poder construirse.**

**Ley 7 — El dominio no conoce IDs de base de datos**

El dominio usa `CurriculumId` (value object), nunca `ObjectId` de MongoDB. La conversión vive en el adaptador de persistencia.

### 4.2 Test arquitectónico

Estas preguntas deben tener las respuestas correctas en cualquier momento del desarrollo:

> "Si cambio MongoDB por PostgreSQL, ¿cuántos archivos toco?"
> **Correcto:** los adaptadores de `infrastructure/persistence/` + 1 línea en el composition root.

> "Si cambio OpenAI por Gemini, ¿cuántos archivos toco?"
> **Correcto:** creo un adaptador nuevo en `infrastructure/ai/` + 1 línea en el composition root.

> "Si expongo una CLI además de HTTP, ¿cuántos archivos toco?"
> **Correcto:** creo `interfaces/cli/` reutilizando los casos de uso. Dominio intacto.

Si alguna respuesta implica tocar archivos de `domain/` o `application/`, hay una violación.

### 4.3 Diagrama conceptual

```
                 ┌───────────────────────────┐
                 │   DRIVING ADAPTERS         │
                 │   (interfaces/http/)       │
                 │   HTTP Controllers         │
                 └──────────┬────────────────┘
                            │
                 ┌──────────▼────────────────┐
                 │   APPLICATION LAYER        │
                 │   (application/)           │
                 │   Use Cases + Ports        │
                 └──────────┬────────────────┘
                            │
                 ┌──────────▼────────────────┐
                 │   DOMAIN (core)            │
                 │   Entities, Value Objects, │
                 │   Domain Services, Errors  │
                 └──────────┬────────────────┘
                            │ (usa puertos)
    ┌──────────┬────────────┼────────────┬──────────┐
    ▼          ▼            ▼            ▼          ▼
┌─────────┐┌─────────┐┌──────────┐┌──────────┐┌─────────┐
│MongoDB  ││OpenAI   ││PDF Parser││ DOCX     ││ Bcrypt  │
│Adapter  ││Adapter  ││Adapter   ││ Parser   ││ Adapter │
└─────────┘└─────────┘└──────────┘└──────────┘└─────────┘
          DRIVEN ADAPTERS (infrastructure/)
```

---

## 5. Estructura de carpetas

### 5.1 Monorepo con Turborepo + pnpm workspaces

```
aplyra/
├── apps/
│   ├── backend/                  # API Fastify
│   └── frontend/                 # Next.js
├── packages/
│   ├── shared-types/             # Tipos compartidos entre backend y frontend
│   ├── eslint-config/            # Config ESLint compartida
│   └── tsconfig/                 # Configs base de TypeScript
├── .github/
│   └── workflows/
│       └── ci.yml                # GitHub Actions
├── docker-compose.yml            # MongoDB local
├── turbo.json                    # Pipeline de tasks de Turborepo
├── pnpm-workspace.yaml           # Declaración de workspaces
├── package.json                  # Raíz (solo deps de herramientas)
├── .gitignore
├── .nvmrc                        # Node version lock
└── README.md
```

**`pnpm-workspace.yaml`:**

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

**`turbo.json` (pipeline base):**

```json
{
  "$schema": "https://turbo.build/schema.json",
  "tasks": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": ["dist/**", ".next/**", "!.next/cache/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    },
    "lint": {
      "outputs": []
    },
    "test": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "test:unit": {
      "outputs": ["coverage/**"]
    },
    "test:integration": {
      "dependsOn": ["^build"],
      "outputs": ["coverage/**"]
    },
    "test:e2e": {
      "dependsOn": ["^build"],
      "outputs": []
    },
    "type-check": {
      "dependsOn": ["^build"],
      "outputs": []
    }
  }
}
```

**`package.json` raíz (scripts principales):**

```json
{
  "name": "aplyra",
  "private": true,
  "packageManager": "pnpm@9.0.0",
  "engines": { "node": ">=20" },
  "scripts": {
    "build": "turbo build",
    "dev": "turbo dev",
    "lint": "turbo lint",
    "test": "turbo test",
    "test:unit": "turbo test:unit",
    "test:integration": "turbo test:integration",
    "test:e2e": "turbo test:e2e",
    "type-check": "turbo type-check",
    "clean": "turbo clean && rm -rf node_modules"
  },
  "devDependencies": {
    "turbo": "^2.0.0",
    "typescript": "^5.4.0",
    "husky": "^9.0.0",
    "lint-staged": "^15.0.0",
    "@commitlint/cli": "^19.0.0",
    "@commitlint/config-conventional": "^19.0.0"
  }
}
```

### 5.2 Packages compartidos

#### `packages/shared-types`

Tipos TypeScript que ambos apps necesitan conocer (principalmente DTOs de API y enums).

```
packages/shared-types/
├── src/
│   ├── api/
│   │   ├── auth.ts              # Tipos de request/response de /auth
│   │   ├── curriculum.ts
│   │   └── optimizacion.ts
│   ├── enums/
│   │   └── index.ts
│   └── index.ts                 # Barrel export
├── package.json
└── tsconfig.json
```

**Importante arquitectónicamente:** este paquete contiene **DTOs**, no entidades de dominio. Las entidades de dominio viven solo en el backend. El frontend consume DTOs del backend vía este paquete compartido.

**`package.json`:**

```json
{
  "name": "@aplyra/shared-types",
  "version": "0.0.0",
  "private": true,
  "main": "./src/index.ts",
  "types": "./src/index.ts",
  "scripts": {
    "lint": "eslint src",
    "type-check": "tsc --noEmit"
  }
}
```

#### `packages/eslint-config`

Configuración ESLint compartida. Backend y frontend la extienden.

```
packages/eslint-config/
├── base.js                       # Reglas compartidas
├── backend.js                    # Extensión para backend (Node)
├── frontend.js                   # Extensión para Next.js
└── package.json
```

#### `packages/tsconfig`

Configuraciones base de TypeScript.

```
packages/tsconfig/
├── base.json                     # Base para todo TS
├── node.json                     # Para backend (extiende base)
├── nextjs.json                   # Para frontend (extiende base)
└── package.json
```

### 5.3 Backend (`apps/backend`)

```
apps/backend/
├── src/
│   ├── domain/                          # NÚCLEO DEL HEXÁGONO
│   │   ├── entities/
│   │   │   ├── Usuario.ts
│   │   │   ├── Curriculum.ts
│   │   │   ├── OfertaTrabajo.ts
│   │   │   ├── AnalisisMatch.ts
│   │   │   └── CurriculumOptimizado.ts
│   │   ├── value-objects/
│   │   │   ├── Email.ts
│   │   │   ├── Password.ts
│   │   │   ├── MatchScore.ts
│   │   │   ├── UsuarioId.ts
│   │   │   ├── CurriculumId.ts
│   │   │   ├── OfertaId.ts
│   │   │   └── CurriculumOptimizadoId.ts
│   │   ├── services/                    # Lógica de dominio pura
│   │   │   ├── CalculadorMatch.ts
│   │   │   ├── ExtractorKeywords.ts
│   │   │   └── ValidadorIntegridadCV.ts
│   │   ├── events/
│   │   │   └── CurriculumOptimizadoGenerado.ts
│   │   └── errors/
│   │       ├── DomainError.ts           # Base
│   │       ├── EmailInvalidoError.ts
│   │       ├── PasswordInvalidaError.ts
│   │       ├── LimiteUsoExcedidoError.ts
│   │       ├── OfertaInsuficienteError.ts
│   │       └── CurriculumInvalidoError.ts
│   │
│   ├── application/                     # ORQUESTACIÓN
│   │   ├── ports/                       # Interfaces (driven ports)
│   │   │   ├── UsuarioRepository.ts
│   │   │   ├── CurriculumRepository.ts
│   │   │   ├── OfertaTrabajoRepository.ts
│   │   │   ├── CurriculumOptimizadoRepository.ts
│   │   │   ├── AIProvider.ts
│   │   │   ├── CVParser.ts
│   │   │   ├── PDFGenerator.ts
│   │   │   ├── PasswordHasher.ts
│   │   │   └── TokenGenerator.ts
│   │   └── use-cases/
│   │       ├── RegistrarUsuario.ts
│   │       ├── AutenticarUsuario.ts
│   │       ├── SubirCurriculum.ts
│   │       ├── CrearCurriculumManual.ts
│   │       ├── AnalizarMatch.ts
│   │       ├── GenerarCurriculumOptimizado.ts
│   │       ├── ListarHistorialCurriculums.ts
│   │       ├── DescargarCurriculumPDF.ts
│   │       └── ConsultarLimiteUso.ts
│   │
│   ├── infrastructure/                  # ADAPTADORES DE SALIDA
│   │   ├── persistence/
│   │   │   ├── mongodb/
│   │   │   │   ├── MongoClient.ts
│   │   │   │   ├── MongoUsuarioRepository.ts
│   │   │   │   ├── MongoCurriculumRepository.ts
│   │   │   │   ├── MongoOfertaTrabajoRepository.ts
│   │   │   │   ├── MongoCurriculumOptimizadoRepository.ts
│   │   │   │   └── mappers/
│   │   │   │       ├── UsuarioMapper.ts
│   │   │   │       ├── CurriculumMapper.ts
│   │   │   │       └── ...
│   │   │   └── in-memory/               # Para tests
│   │   │       ├── InMemoryUsuarioRepository.ts
│   │   │       ├── InMemoryCurriculumRepository.ts
│   │   │       └── ...
│   │   ├── ai/
│   │   │   ├── openai/
│   │   │   │   └── OpenAIProvider.ts
│   │   │   └── gemini/
│   │   │       └── GeminiProvider.ts
│   │   ├── parsers/
│   │   │   ├── PDFCVParser.ts
│   │   │   └── DOCXCVParser.ts
│   │   ├── pdf-generation/
│   │   │   └── PuppeteerPDFGenerator.ts
│   │   └── security/
│   │       ├── BcryptPasswordHasher.ts
│   │       └── JWTTokenGenerator.ts
│   │
│   ├── interfaces/                      # ADAPTADORES DE ENTRADA
│   │   └── http/
│   │       ├── server.ts                # Bootstrap de Fastify
│   │       ├── controllers/
│   │       │   ├── AuthController.ts
│   │       │   ├── CurriculumController.ts
│   │       │   ├── OptimizacionController.ts
│   │       │   └── HistorialController.ts
│   │       ├── routes/
│   │       │   ├── authRoutes.ts
│   │       │   ├── curriculumRoutes.ts
│   │       │   └── optimizacionRoutes.ts
│   │       ├── middlewares/
│   │       │   ├── authMiddleware.ts
│   │       │   └── errorHandler.ts
│   │       ├── schemas/                 # Validación zod de request
│   │       │   ├── authSchemas.ts
│   │       │   └── curriculumSchemas.ts
│   │       └── dto/                     # DTOs HTTP (no confundir con entidades)
│   │           └── ...
│   │
│   └── shared/
│       ├── config/
│       │   └── env.ts                   # Carga y valida variables de entorno
│       └── container.ts                 # Composition root (DI)
│
├── tests/
│   ├── unit/                            # Dominio puro
│   ├── integration/                     # Casos de uso con fakes
│   └── e2e/                             # HTTP completo
│
├── package.json
├── tsconfig.json                        # Extiende de @aplyra/tsconfig/node.json
├── vitest.config.ts
├── .eslintrc.cjs                        # Extiende de @aplyra/eslint-config/backend
└── .env.example
```

**`apps/backend/package.json` (scripts clave):**

```json
{
  "name": "@aplyra/backend",
  "private": true,
  "scripts": {
    "dev": "tsx watch src/interfaces/http/server.ts",
    "build": "tsc",
    "start": "node dist/interfaces/http/server.js",
    "lint": "eslint src",
    "test": "vitest run",
    "test:unit": "vitest run tests/unit",
    "test:integration": "vitest run tests/integration",
    "test:e2e": "vitest run tests/e2e",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "@aplyra/shared-types": "workspace:*",
    "fastify": "^4.26.0",
    "mongodb": "^6.5.0",
    "zod": "^3.22.0",
    "bcrypt": "^5.1.0",
    "jsonwebtoken": "^9.0.0",
    "openai": "^4.0.0",
    "@google/generative-ai": "^0.3.0",
    "pdf-parse": "^1.1.1",
    "mammoth": "^1.7.0",
    "puppeteer": "^22.0.0"
  }
}
```

### 5.4 Frontend (`apps/frontend`)

```
apps/frontend/
├── src/
│   ├── app/                             # Next.js App Router
│   │   ├── (auth)/
│   │   │   ├── login/page.tsx
│   │   │   └── register/page.tsx
│   │   ├── (dashboard)/
│   │   │   ├── layout.tsx
│   │   │   ├── page.tsx                 # Home del dashboard
│   │   │   ├── curriculums/
│   │   │   │   ├── page.tsx             # Lista de CVs
│   │   │   │   ├── nuevo/page.tsx       # Subir/crear CV
│   │   │   │   └── [id]/page.tsx        # Detalle
│   │   │   ├── optimizar/
│   │   │   │   └── page.tsx             # Pegar oferta y generar
│   │   │   └── historial/
│   │   │       └── page.tsx
│   │   ├── layout.tsx
│   │   ├── page.tsx                     # Landing pública
│   │   └── globals.css
│   ├── components/
│   │   ├── ui/                          # shadcn components
│   │   ├── forms/
│   │   ├── cv/
│   │   └── layout/
│   ├── lib/
│   │   ├── api-client.ts                # Wrapper de fetch
│   │   └── utils.ts
│   ├── hooks/
│   │   ├── useAuth.ts
│   │   └── useCurriculums.ts
│   ├── contexts/
│   │   └── AuthContext.tsx
│   └── types/
│       └── api.ts                       # Re-exports de @aplyra/shared-types
├── public/
├── package.json
├── tsconfig.json                        # Extiende de @aplyra/tsconfig/nextjs.json
├── next.config.js
├── tailwind.config.ts
└── .eslintrc.cjs                        # Extiende de @aplyra/eslint-config/frontend
```

**`apps/frontend/package.json` (scripts clave):**

```json
{
  "name": "@aplyra/frontend",
  "private": true,
  "scripts": {
    "dev": "next dev -p 3000",
    "build": "next build",
    "start": "next start",
    "lint": "next lint",
    "type-check": "tsc --noEmit"
  },
  "dependencies": {
    "@aplyra/shared-types": "workspace:*",
    "next": "^14.2.0",
    "react": "^18.3.0",
    "react-dom": "^18.3.0",
    "react-hook-form": "^7.50.0",
    "zod": "^3.22.0",
    "@hookform/resolvers": "^3.3.0",
    "lucide-react": "^0.350.0"
  }
}
```

---

## 6. Modelo de dominio

### 6.1 Entidades

#### 6.1.1 `Usuario`

**Responsabilidades:** representar una cuenta del sistema y proteger sus invariantes.

**Propiedades:**

- `id: UsuarioId`
- `email: Email`
- `nombre: string` (no vacío, mínimo 2 caracteres)
- `passwordHash: string`
- `fechaRegistro: Date`
- `limiteUsoMensual: number` (por defecto 1)
- `usosMesActual: number`
- `mesActualReferencia: string` (formato "YYYY-MM")

**Métodos:**

- `static crear(datos)` — factory que valida y construye
- `puedeGenerarOptimizacion(): boolean`
- `registrarUso(): void` (incrementa contador, resetea si cambió el mes)
- `cambiarNombre(nuevo: string): void`

**Invariantes:**

- Email debe ser válido (delegado al value object `Email`)
- Nombre mínimo 2 caracteres
- Límite de uso nunca negativo

#### 6.1.2 `Curriculum`

**Responsabilidades:** representar el CV base del usuario con su contenido estructurado.

**Propiedades:**

- `id: CurriculumId`
- `usuarioId: UsuarioId`
- `titulo: string` (ej: "CV Desarrollador Backend")
- `datosPersonales: DatosPersonales` (value object)
- `experiencias: Experiencia[]`
- `educacion: Educacion[]`
- `habilidades: Habilidad[]`
- `idiomas: Idioma[]`
- `certificaciones: Certificacion[]`
- `fechaCreacion: Date`
- `fechaUltimaActualizacion: Date`

**Métodos:**

- `static crearDesdeParser(datosExtraidos, usuarioId)`
- `static crearManual(input, usuarioId)`
- `agregarExperiencia(exp: Experiencia): void`
- `obtenerTextoCompleto(): string` (para análisis de keywords)
- `validarCompletitud(): ResultadoValidacion`

**Invariantes:**

- Debe tener al menos datos personales y una experiencia O una educación
- No pueden haber experiencias con fechas de inicio posteriores a fecha de fin

#### 6.1.3 `OfertaTrabajo`

**Responsabilidades:** representar una oferta laboral pegada por el usuario.

**Propiedades:**

- `id: OfertaId`
- `usuarioId: UsuarioId`
- `titulo: string`
- `empresa: string | null`
- `descripcion: string`
- `keywordsExtraidas: string[]` (calculado al crear)
- `fechaCaptura: Date`

**Métodos:**

- `static crear(input)` — valida longitud mínima
- `contarPalabras(): number`

**Invariantes:**

- Descripción debe tener mínimo 100 palabras (ver `OfertaInsuficienteError`)

#### 6.1.4 `AnalisisMatch`

**Responsabilidades:** resultado de cruzar un CV con una oferta.

**Propiedades:**

- `curriculumId: CurriculumId`
- `ofertaId: OfertaId`
- `score: MatchScore` (value object 0-100)
- `keywordsEncontradas: string[]`
- `keywordsFaltantes: string[]`
- `sugerenciasPorSeccion: Map<string, string[]>`
- `fechaAnalisis: Date`

**Métodos:**

- `static calcular(curriculum, oferta, calculador: CalculadorMatch)`
- `esScoreAceptable(): boolean` (score >= 70)

#### 6.1.5 `CurriculumOptimizado`

**Responsabilidades:** versión optimizada del CV para una oferta específica.

**Propiedades:**

- `id: CurriculumOptimizadoId`
- `curriculumOrigenId: CurriculumId`
- `ofertaId: OfertaId`
- `usuarioId: UsuarioId`
- `contenidoOptimizado: ContenidoCV`
- `scoreOriginal: MatchScore`
- `scoreOptimizado: MatchScore`
- `version: number`
- `fechaGeneracion: Date`

**Métodos:**

- `static crear(input, validador: ValidadorIntegridadCV)`
- `obtenerMejoraPct(): number`

**Invariantes CRÍTICOS:**

- El contenido optimizado NO puede contener experiencias, educación o certificaciones que no estén en el CV origen. Esto se valida mediante `ValidadorIntegridadCV` al construir la entidad. Si falla, se lanza `CurriculumInvalidoError`.
- El score optimizado debe ser >= score original (si es menor, algo salió mal).

### 6.2 Value Objects

Todos los value objects son **inmutables** y **se validan en el constructor**.

#### `Email`

- Validación con regex RFC básica
- Normaliza a lowercase
- Método `valor()` devuelve el string
- Método `equals(otro: Email)`

#### `Password` (solo para entrada; nunca se persiste)

- Mínimo 8 caracteres
- Al menos una mayúscula
- Al menos un número
- Método `valor()` para hashear desde el caso de uso

#### `MatchScore`

- Número entre 0 y 100
- Método `valor()`, `esBajo()`, `esAceptable()`, `esExcelente()`

#### `UsuarioId`, `CurriculumId`, `OfertaId`, `CurriculumOptimizadoId`

- Todos envuelven un UUID v4
- Tienen factory `generar()` y `desdeString(s: string)`
- Método `equals(otro: XId)`

#### `DatosPersonales`

- Nombre completo, email de contacto, teléfono, ubicación, enlaces (LinkedIn, GitHub, portfolio)

#### `Experiencia`, `Educacion`, `Habilidad`, `Idioma`, `Certificacion`

- Cada uno con sus propios invariantes (fechas, niveles, etc.)

### 6.3 Servicios de dominio

Son clases con lógica que no pertenece naturalmente a una entidad individual.

#### `CalculadorMatch`

**Responsabilidad:** calcular el score de match entre un CV y una oferta.

**Lógica:**

1. Recibir `Curriculum` y `OfertaTrabajo`
2. Extraer keywords relevantes de la oferta (delegando a `ExtractorKeywords`)
3. Buscar esas keywords en el texto del CV
4. Calcular score ponderado: 60% skills técnicas + 30% experiencia + 10% educación
5. Devolver `AnalisisMatch` con el detalle

**NO hace:** llamadas a IA, acceso a DB, HTTP. Es lógica pura.

#### `ExtractorKeywords`

**Responsabilidad:** extraer palabras clave de un texto (oferta laboral).

**Lógica:**

1. Tokenizar
2. Eliminar stopwords (listas en español e inglés)
3. Identificar n-gramas técnicos comunes (ej: "machine learning", "react native")
4. Devolver lista ordenada por relevancia

#### `ValidadorIntegridadCV`

**Responsabilidad:** verificar que un CV optimizado no invente contenido vs el CV origen.

**Lógica:**

1. Comparar experiencias: cada experiencia del optimizado debe mapear a una del origen (permite reformulación de logros pero no invención de puestos)
2. Comparar educación y certificaciones igual
3. Las habilidades del optimizado pueden ser subconjunto de las originales, NUNCA superconjunto
4. Si detecta invención, devuelve lista de problemas

### 6.4 Errores de dominio

Todos extienden de `DomainError`. No usan códigos HTTP (eso es responsabilidad de la capa de interfaces).

- `EmailInvalidoError(email: string)`
- `PasswordInvalidaError(razon: string)`
- `LimiteUsoExcedidoError(usosActuales: number, limite: number)`
- `OfertaInsuficienteError(palabrasRecibidas: number, minimo: number)`
- `CurriculumInvalidoError(problemas: string[])`
- `UsuarioNoEncontradoError(id: UsuarioId)`
- `CredencialesInvalidasError()`
- `CurriculumNoEncontradoError(id: CurriculumId)`

---

## 7. Puertos (interfaces)

Todos viven en `application/ports/`. El dominio los define (conceptualmente); la infraestructura los implementa.

### 7.1 `UsuarioRepository`

```typescript
interface UsuarioRepository {
  guardar(usuario: Usuario): Promise<void>;
  buscarPorId(id: UsuarioId): Promise<Usuario | null>;
  buscarPorEmail(email: Email): Promise<Usuario | null>;
  existePorEmail(email: Email): Promise<boolean>;
}
```

### 7.2 `CurriculumRepository`

```typescript
interface CurriculumRepository {
  guardar(cv: Curriculum): Promise<void>;
  buscarPorId(id: CurriculumId): Promise<Curriculum | null>;
  listarPorUsuario(usuarioId: UsuarioId): Promise<Curriculum[]>;
  eliminar(id: CurriculumId): Promise<void>;
}
```

### 7.3 `OfertaTrabajoRepository`

```typescript
interface OfertaTrabajoRepository {
  guardar(oferta: OfertaTrabajo): Promise<void>;
  buscarPorId(id: OfertaId): Promise<OfertaTrabajo | null>;
  listarPorUsuario(usuarioId: UsuarioId): Promise<OfertaTrabajo[]>;
}
```

### 7.4 `CurriculumOptimizadoRepository`

```typescript
interface CurriculumOptimizadoRepository {
  guardar(cvOpt: CurriculumOptimizado): Promise<void>;
  buscarPorId(id: CurriculumOptimizadoId): Promise<CurriculumOptimizado | null>;
  listarPorUsuario(usuarioId: UsuarioId): Promise<CurriculumOptimizado[]>;
}
```

### 7.5 `AIProvider`

```typescript
interface AIProvider {
  optimizarCurriculum(input: OptimizarCVInput): Promise<ContenidoCV>;
}

interface OptimizarCVInput {
  curriculumOriginal: ContenidoCV;
  descripcionOferta: string;
  keywordsObjetivo: string[];
  idioma: 'es' | 'en';
}
```

**Importante:** el puerto NO expone conceptos de OpenAI (models, temperature, etc.). Habla el lenguaje del dominio.

### 7.6 `CVParser`

```typescript
interface CVParser {
  parsear(archivo: ArchivoBuffer): Promise<DatosExtraidosCV>;
  soportaFormato(mimeType: string): boolean;
}

interface ArchivoBuffer {
  contenido: Buffer;
  mimeType: string;
  nombreOriginal: string;
}
```

Habrá dos implementaciones: `PDFCVParser` y `DOCXCVParser`. Un adaptador superior (`CVParserFacade`) decide cuál usar según el mime type.

### 7.7 `PDFGenerator`

```typescript
interface PDFGenerator {
  generarDesdeCV(cv: ContenidoCV): Promise<Buffer>;
}
```

### 7.8 `PasswordHasher`

```typescript
interface PasswordHasher {
  hashear(password: Password): Promise<string>;
  verificar(password: Password, hash: string): Promise<boolean>;
}
```

### 7.9 `TokenGenerator`

```typescript
interface TokenGenerator {
  generar(usuarioId: UsuarioId): string;
  verificar(token: string): UsuarioId | null;
}
```

---

## 8. Casos de uso

Cada caso de uso es una clase con un método `ejecutar(input): Promise<output>`. Dependencias inyectadas por constructor.

### 8.1 `RegistrarUsuario`

**Dependencias:** `UsuarioRepository`, `PasswordHasher`

**Input:**

```typescript
{
  email: string;
  nombre: string;
  password: string;
}
```

**Output:**

```typescript
{
  usuarioId: string;
  email: string;
  nombre: string;
}
```

**Flujo:**

1. Construir value objects `Email` y `Password` (validan formato)
2. Verificar que email no exista (`existePorEmail`)
3. Hashear password
4. Construir entidad `Usuario` via `Usuario.crear(...)`
5. Persistir
6. Devolver DTO

**Errores posibles:** `EmailInvalidoError`, `PasswordInvalidaError`, `EmailYaRegistradoError`

### 8.2 `AutenticarUsuario`

**Dependencias:** `UsuarioRepository`, `PasswordHasher`, `TokenGenerator`

**Input:** `{ email: string, password: string }`

**Output:** `{ token: string, usuario: { id, email, nombre } }`

**Flujo:**

1. Buscar usuario por email
2. Si no existe → `CredencialesInvalidasError`
3. Verificar password contra hash
4. Si no coincide → `CredencialesInvalidasError`
5. Generar token
6. Devolver DTO

### 8.3 `SubirCurriculum`

**Dependencias:** `CVParser`, `CurriculumRepository`

**Input:** `{ usuarioId, archivo: ArchivoBuffer, titulo }`

**Output:** `{ curriculumId, titulo, datosExtraidos }`

**Flujo:**

1. Validar que el parser soporte el mime type
2. Parsear archivo → `DatosExtraidosCV`
3. Construir entidad `Curriculum` via factory
4. Persistir
5. Devolver DTO

### 8.4 `CrearCurriculumManual`

**Dependencias:** `CurriculumRepository`

**Input:** datos completos estructurados del CV.

**Flujo:** construcción directa de la entidad + persistencia.

### 8.5 `AnalizarMatch`

**Dependencias:** `CurriculumRepository`, `OfertaTrabajoRepository`, `CalculadorMatch` (servicio de dominio), `ExtractorKeywords` (servicio de dominio)

**Input:** `{ curriculumId, ofertaId }` (la oferta ya fue creada previamente)

**Output:** `{ score, keywordsEncontradas, keywordsFaltantes, sugerencias }`

### 8.6 `GenerarCurriculumOptimizado`

**Dependencias:**

- `UsuarioRepository`
- `CurriculumRepository`
- `OfertaTrabajoRepository`
- `CurriculumOptimizadoRepository`
- `AIProvider`
- `CalculadorMatch`
- `ValidadorIntegridadCV`
- `ExtractorKeywords`

**Input:** `{ usuarioId, curriculumId, ofertaId }`

**Output:** `{ curriculumOptimizadoId, scoreOriginal, scoreOptimizado, mejoraPct }`

**Flujo:**

1. Cargar usuario → verificar `puedeGenerarOptimizacion()` (regla de negocio)
2. Si no puede → `LimiteUsoExcedidoError`
3. Cargar CV y oferta
4. Calcular match original
5. Llamar a `AIProvider.optimizarCurriculum(...)`
6. Construir entidad `CurriculumOptimizado` (aquí se ejecuta `ValidadorIntegridadCV`)
7. Si el validador detecta invención → `CurriculumInvalidoError`
8. Calcular match optimizado
9. Persistir CV optimizado
10. Registrar uso en usuario (`usuario.registrarUso()`)
11. Persistir usuario actualizado
12. Devolver DTO

**Este caso de uso es el corazón del sistema.** Muestra perfectamente cómo múltiples puertos colaboran orquestados por la lógica de aplicación, sin que el dominio sepa nada externo.

### 8.7 `ListarHistorialCurriculums`

**Dependencias:** `CurriculumOptimizadoRepository`

**Input:** `{ usuarioId }`

**Output:** lista de CVs optimizados ordenados por fecha desc.

### 8.8 `DescargarCurriculumPDF`

**Dependencias:** `CurriculumOptimizadoRepository`, `PDFGenerator`

**Input:** `{ usuarioId, curriculumOptimizadoId }`

**Output:** `Buffer` del PDF.

**Flujo:**

1. Cargar CV optimizado
2. Verificar que pertenece al usuario (autorización en el caso de uso)
3. Generar PDF
4. Devolver buffer

### 8.9 `ConsultarLimiteUso`

**Dependencias:** `UsuarioRepository`

**Output:** `{ usosMesActual, limiteMensual, puedeGenerar }`

---

## 9. Adaptadores (infraestructura)

### 9.1 Persistencia — MongoDB

Cada repositorio MongoDB tiene un **mapper** asociado que convierte entre entidad de dominio y documento Mongo.

**Ejemplo conceptual `MongoUsuarioRepository`:**

```typescript
class MongoUsuarioRepository implements UsuarioRepository {
  constructor(private collection: Collection<UsuarioDoc>) {}

  async guardar(usuario: Usuario): Promise<void> {
    const doc = UsuarioMapper.toDocument(usuario);
    await this.collection.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true });
  }

  async buscarPorId(id: UsuarioId): Promise<Usuario | null> {
    const doc = await this.collection.findOne({ _id: id.valor() });
    return doc ? UsuarioMapper.toDomain(doc) : null;
  }
  // ...
}
```

**Regla:** el `UsuarioMapper` vive en `infrastructure/persistence/mongodb/mappers/`. El dominio no lo conoce.

### 9.2 Persistencia — In-Memory

Implementaciones que usan un `Map` interno. Idénticas interfaces que las de Mongo. Se usan en tests de casos de uso para velocidad y aislamiento.

### 9.3 AI — OpenAI

`OpenAIProvider implements AIProvider`:

- Construye el prompt específico para optimización de CV
- Llama a `gpt-4o-mini` (por costo) o `gpt-4o` (por calidad)
- Parsea la respuesta JSON (pide al modelo salida estructurada)
- Convierte a `ContenidoCV` y devuelve

**Prompt base (a refinar durante desarrollo):**

```
Eres un experto en optimización de CVs para sistemas ATS.
Recibes un CV original y una descripción de oferta laboral.
Tu tarea es reescribir el CV manteniendo la VERACIDAD ABSOLUTA
de la experiencia declarada, pero optimizando el lenguaje para
incluir las keywords de la oferta y destacar la relevancia.

REGLAS ESTRICTAS:
- NO inventes experiencias, empleos, educación o certificaciones
- NO cambies fechas ni nombres de empresas/instituciones
- SÍ reformula los logros usando verbos de acción
- SÍ incluye las keywords de la oferta donde sea aplicable y veraz
- SÍ reordena habilidades por relevancia al puesto

Devuelve únicamente JSON válido siguiendo el schema proporcionado.
```

### 9.4 AI — Gemini (adaptador alternativo)

`GeminiProvider implements AIProvider`:

- Misma interfaz que OpenAI
- Usa Google Generative AI SDK
- **Demuestra OCP de SOLID**: cambiar proveedor no modifica casos de uso

### 9.5 Parsers

`PDFCVParser`:

- Usa `pdf-parse` para extraer texto
- Aplica heurísticas para detectar secciones (experiencia, educación, etc.)
- Devuelve `DatosExtraidosCV`

`DOCXCVParser`:

- Usa `mammoth` para extraer texto de DOCX
- Misma estructura de salida

**Importante:** el heurístico de extracción es imperfecto; por eso el MVP también ofrece el formulario manual.

### 9.6 PDF Generator

`PuppeteerPDFGenerator`:

- Renderiza un HTML template (plantilla simple, limpia)
- Genera PDF desde Chromium headless
- Una sola plantilla para MVP

### 9.7 Seguridad

`BcryptPasswordHasher` — implementa con bcrypt, cost factor 10.

`JWTTokenGenerator` — genera JWT con expiración 7 días, firma con secreto de env.

---

## 10. API REST — Endpoints

Todos bajo prefijo `/api/v1`.

### 10.1 Autenticación

| Método | Ruta             | Descripción                   | Auth |
| ------ | ---------------- | ----------------------------- | ---- |
| POST   | `/auth/register` | Registrar usuario             | No   |
| POST   | `/auth/login`    | Iniciar sesión                | No   |
| GET    | `/auth/me`       | Datos del usuario autenticado | Sí   |

**POST /auth/register**

```json
Request:
{
  "email": "matos@example.com",
  "nombre": "Matos Rodríguez",
  "password": "ClaveSegura123"
}

Response 201:
{
  "usuarioId": "uuid",
  "email": "matos@example.com",
  "nombre": "Matos Rodríguez"
}

Errores:
- 400 EmailInvalidoError
- 400 PasswordInvalidaError
- 409 EmailYaRegistradoError
```

**POST /auth/login**

```json
Request: { "email", "password" }
Response 200: { "token", "usuario": { "id", "email", "nombre" } }
Errores: 401 CredencialesInvalidasError
```

### 10.2 Currículums

| Método | Ruta                  | Descripción                    |
| ------ | --------------------- | ------------------------------ |
| POST   | `/curriculums/upload` | Subir CV (multipart/form-data) |
| POST   | `/curriculums`        | Crear CV manual (JSON)         |
| GET    | `/curriculums`        | Listar CVs del usuario         |
| GET    | `/curriculums/:id`    | Detalle de CV                  |
| DELETE | `/curriculums/:id`    | Eliminar CV                    |

### 10.3 Ofertas de trabajo

| Método | Ruta       | Descripción                                    |
| ------ | ---------- | ---------------------------------------------- |
| POST   | `/ofertas` | Registrar oferta (devuelve keywords extraídas) |
| GET    | `/ofertas` | Listar ofertas del usuario                     |

### 10.4 Optimización

| Método | Ruta                   | Descripción                                    |
| ------ | ---------------------- | ---------------------------------------------- |
| POST   | `/optimizar/analizar`  | Analizar match entre CV y oferta (sin generar) |
| POST   | `/optimizar/generar`   | Generar CV optimizado                          |
| GET    | `/optimizar/historial` | Lista de CVs optimizados                       |
| GET    | `/optimizar/:id`       | Detalle de CV optimizado                       |
| GET    | `/optimizar/:id/pdf`   | Descargar PDF                                  |

**POST /optimizar/generar**

```json
Request:
{
  "curriculumId": "uuid",
  "ofertaId": "uuid"
}

Response 201:
{
  "curriculumOptimizadoId": "uuid",
  "scoreOriginal": 42,
  "scoreOptimizado": 87,
  "mejoraPct": 107.14,
  "fechaGeneracion": "2026-04-23T..."
}

Errores:
- 403 LimiteUsoExcedidoError
- 404 CurriculumNoEncontradoError
- 422 CurriculumInvalidoError (si la IA inventó datos)
```

### 10.5 Límite de uso

| Método | Ruta                   | Descripción                                |
| ------ | ---------------------- | ------------------------------------------ |
| GET    | `/usuarios/limite-uso` | Consultar cuántas optimizaciones le quedan |

### 10.6 Manejo de errores HTTP

Middleware `errorHandler.ts` traduce errores de dominio a HTTP:

| Error de dominio             | Status HTTP |
| ---------------------------- | ----------- |
| `EmailInvalidoError`         | 400         |
| `PasswordInvalidaError`      | 400         |
| `OfertaInsuficienteError`    | 400         |
| `CredencialesInvalidasError` | 401         |
| `NoAutorizadoError`          | 403         |
| `LimiteUsoExcedidoError`     | 403         |
| `*NoEncontradoError`         | 404         |
| `EmailYaRegistradoError`     | 409         |
| `CurriculumInvalidoError`    | 422         |
| Cualquier otro               | 500         |

---

## 11. Frontend

### 11.1 Flujo de usuario

1. **Landing** (`/`) — pitch del producto, CTA "Empezar gratis"
2. **Registro** (`/register`) — form email + nombre + password
3. **Login** (`/login`)
4. **Dashboard** (`/dashboard`) — resumen: CVs subidos, optimizaciones hechas, uso del mes
5. **Subir CV** (`/dashboard/curriculums/nuevo`) — drag & drop + opción manual
6. **Mis CVs** (`/dashboard/curriculums`) — lista con acciones
7. **Optimizar** (`/dashboard/optimizar`) — seleccionar CV + pegar oferta → ver análisis → generar
8. **Resultado** — muestra score original vs optimizado, preview del CV, botón descarga
9. **Historial** (`/dashboard/historial`) — todas las optimizaciones

### 11.2 Pantallas clave — detalle

#### Pantalla "Optimizar"

**Paso 1 — Selección**

- Dropdown con CVs del usuario
- Textarea grande para pegar la oferta (validación: mínimo 100 palabras, muestra contador)

**Paso 2 — Análisis previo**

- Se muestra el análisis de match **antes** de generar
- Score grande, keywords encontradas (verde) vs faltantes (rojo/amarillo)
- Botón "Generar versión optimizada" (advierte que usará 1 crédito)

**Paso 3 — Resultado**

- Split view: CV original vs CV optimizado
- Badges de mejora por sección
- Botón descargar PDF
- Botón "Guardar y volver al historial"

### 11.3 Diseño visual (Tailwind + shadcn/ui)

**Paleta:**

- Primary: indigo/violet (refleja "Aplyra", tecnología moderna)
- Accent: emerald para éxitos, rose para alertas
- Fondo: blanco/neutral-50 en light mode, neutral-950 en dark mode

**Tipografía:**

- Sans serif moderna (Inter via Google Fonts)
- Jerarquía clara: h1 text-4xl, h2 text-2xl, body text-base

**Componentes:**

- `Card`, `Button`, `Input`, `Textarea`, `Dialog`, `Badge`, `Progress` de shadcn/ui
- Layout con sidebar en dashboard

### 11.4 Autenticación en cliente

- Token JWT en `httpOnly` cookie (ideal) o `localStorage` (más simple para MVP)
- `AuthContext` provee estado de usuario
- Middleware en `app/(dashboard)/layout.tsx` redirige a login si no hay token

### 11.5 Cliente HTTP

Wrapper en `lib/api-client.ts`:

```typescript
export class ApiClient {
  private baseURL: string;
  constructor(baseURL: string) { ... }

  async post<T>(path: string, body: unknown, auth = true): Promise<T> { ... }
  async get<T>(path: string, auth = true): Promise<T> { ... }
  // Manejo centralizado de errores, refresh de token, etc.
}
```

---

## 12. Aplicación de SOLID

Cada principio debe estar documentado en el README con un archivo/clase específica como ejemplo.

### 12.1 SRP — Single Responsibility Principle

**Ejemplo:** `CalculadorMatch` solo calcula el score. NO guarda resultados. NO llama a IA. NO valida integridad. Si necesitas otro comportamiento, creas otro servicio.

**Anti-ejemplo a evitar:**

```
class CVService {
  parse() {}
  calculate() {}
  save() {}
  sendEmail() {}
  optimize() {}
}
```

### 12.2 OCP — Open/Closed Principle

**Ejemplo:** Agregar soporte para Anthropic Claude como proveedor de IA no requiere modificar ningún caso de uso ni entidad. Solo se crea `infrastructure/ai/claude/ClaudeProvider.ts` implementando `AIProvider` y se registra en el container.

**Cómo se demuestra en sustentación:** mostrar el commit donde agregas el adaptador Gemini sin tocar ni un archivo del dominio.

### 12.3 LSP — Liskov Substitution Principle

**Ejemplo:** cualquier implementación de `AIProvider` (OpenAI, Gemini, futuro Claude) es intercambiable. Todas respetan el contrato: reciben un `OptimizarCVInput` y devuelven un `ContenidoCV`. Si `GeminiProvider` tuviera efectos secundarios distintos (ej: mutar el input), violaría LSP.

### 12.4 ISP — Interface Segregation Principle

**Ejemplo:** en vez de una mega-interfaz `IServicioCVs` que tenga `parsear()`, `optimizar()`, `generarPDF()`, `guardarEnDB()`, tenemos cuatro interfaces pequeñas: `CVParser`, `AIProvider`, `PDFGenerator`, `CurriculumRepository`. Cada caso de uso depende solo de las que realmente usa.

### 12.5 DIP — Dependency Inversion Principle

**Ejemplo:** `GenerarCurriculumOptimizado` depende de la interfaz `AIProvider`, no de `OpenAIProvider`. La clase concreta se inyecta en el composition root. El caso de uso ni siquiera sabe que OpenAI existe.

**Código de referencia:**

```typescript
// MAL (viola DIP):
class GenerarCurriculumOptimizado {
  private openai = new OpenAIProvider(...);
  async ejecutar(...) { this.openai.call(...) }
}

// BIEN:
class GenerarCurriculumOptimizado {
  constructor(private aiProvider: AIProvider) {}
  async ejecutar(...) { this.aiProvider.optimizarCurriculum(...) }
}
```

---

## 13. Clean Code — Convenciones

### 13.1 Nomenclatura

- **Entidades y value objects**: sustantivos del dominio en español (`Usuario`, `Curriculum`, `OfertaTrabajo`, `MatchScore`)
- **Casos de uso**: verbo + sustantivo en español (`RegistrarUsuario`, `GenerarCurriculumOptimizado`)
- **Puertos**: sustantivo en inglés con sufijo de rol (`UsuarioRepository`, `AIProvider`) — inglés para interfaces técnicas es convención, queda a elección pero debe ser consistente
- **Adaptadores**: tecnología + puerto (`MongoUsuarioRepository`, `OpenAIProvider`)
- **Controllers**: recurso + `Controller` (`AuthController`)
- **Variables**: camelCase, nombres completos (no `u` sino `usuario`, no `cv` sino `curriculum` en código de negocio)

### 13.2 Funciones

- Máximo 20 líneas (regla de pulgar; si pasa, extraer)
- Un solo nivel de abstracción por función
- Máximo 3 parámetros (si son más, usar un objeto)
- Sin flags booleanas (en vez de `procesar(cv, true)`, hacer dos métodos)

### 13.3 Comentarios

- **No comentar qué hace el código** (el código debe decirlo solo)
- **Sí comentar por qué** cuando la decisión es no obvia
- **TODO** permitidos pero con issue/ticket asociado
- Sin código comentado (si no se usa, se borra; Git lo recuerda)

### 13.4 Errores

- Nunca capturar `Error` genérico sin re-lanzar algo más específico
- Errores de dominio extienden `DomainError`
- En la capa HTTP, un único `errorHandler` middleware centraliza la traducción a HTTP

### 13.5 Formato

- ESLint + Prettier configurados
- 2 espacios de indentación
- Comillas simples para strings
- Punto y coma al final de statements
- Trailing commas en multilineales

---

## 14. Estrategia de Refactor y commits

Esta sección es **crítica** para demostrar el tema "Refactor" de la unidad.

### 14.1 Conventional Commits

Usar el formato:

```
<tipo>(<scope>): <descripción>

[cuerpo opcional]

[footer opcional]
```

**Tipos:**

- `feat`: nueva funcionalidad
- `fix`: corrección de bug
- `refactor`: cambio de código sin alterar comportamiento externo
- `test`: agregar o modificar tests
- `docs`: cambios en documentación
- `chore`: tareas de mantenimiento (dependencias, config)
- `style`: formato, punto y coma, sin cambios de lógica

### 14.2 Estrategia de commits para mostrar Refactor

**Filosofía:** el historial de Git debe contar la historia arquitectónica del proyecto. Cuando el jurado mire `git log --oneline`, debe ver la evolución desde implementaciones acopladas hacia versiones limpias.

**Patrón recomendado:**

1. Primero implementa la funcionalidad **como sea** en un commit `feat:`
2. Luego en commits siguientes, refactoriza con commits `refactor:` explícitos

**Ejemplos de commits de refactor que debes tener:**

```
refactor(domain): extract Email value object from Usuario entity
refactor(application): introduce AIProvider port to decouple OpenAI
refactor(use-cases): move integrity validation from controller to domain service
refactor(infra): replace inline Mongo queries with repository mapper
refactor(http): remove business logic from CurriculumController
refactor(solid): apply DIP to GenerarCurriculumOptimizado dependencies
refactor(solid): split CVService into CVParser and CVValidator (ISP)
```

### 14.3 Ejemplo narrativo

**Commit 1** — `feat(optimizacion): add basic cv optimization with openai`
Versión inicial con todo en el controller: llama a OpenAI directo, guarda en Mongo directo, valida inline.

**Commit 2** — `refactor(optimizacion): extract AIProvider port and OpenAIProvider adapter`
Se crea la interfaz, se mueve la llamada OpenAI al adaptador.

**Commit 3** — `refactor(optimizacion): introduce GenerarCurriculumOptimizado use case`
Se saca la lógica del controller al caso de uso.

**Commit 4** — `refactor(optimizacion): move integrity validation to domain service`
Se crea `ValidadorIntegridadCV` en `domain/services/`.

**Commit 5** — `refactor(solid): apply SRP by splitting MatchCalculator and KeywordExtractor`

Cada commit **mejora la arquitectura sin cambiar el comportamiento externo**. Es exactamente la definición de refactor de Fowler.

### 14.4 README con link al historial

En el README, incluir una sección "Historia arquitectónica" con referencias a commits específicos que ilustran cada principio SOLID y el refactor hacia hexagonal.

---

## 15. Testing

### 15.1 Pirámide de tests

- **Muchos tests unitarios** de dominio (rápidos, sin dependencias)
- **Varios tests de integración** de casos de uso (con fakes in-memory)
- **Pocos tests e2e** de HTTP (flujos críticos)

### 15.2 Tests unitarios de dominio

**Objetivo:** verificar invariantes y lógica pura.

**Ejemplos de tests que debes tener:**

- `Email` rechaza strings inválidos
- `MatchScore` no permite valores fuera de 0-100
- `Usuario.puedeGenerarOptimizacion()` devuelve false cuando se excede el límite
- `Usuario.registrarUso()` resetea el contador si cambió el mes
- `CalculadorMatch` devuelve score correcto dado un CV y oferta
- `ValidadorIntegridadCV` detecta experiencia inventada

**No requieren ningún mock externo.** Son pura lógica.

### 15.3 Tests de integración de casos de uso

**Objetivo:** verificar orquestación con dependencias fake.

Se usan los repositorios `InMemory*` + fakes de `AIProvider`, `PDFGenerator`, etc.

**Ejemplo:** test de `GenerarCurriculumOptimizado`:

1. Arrange: usuario en el repo in-memory con límite ya alcanzado
2. Act: ejecutar caso de uso
3. Assert: lanza `LimiteUsoExcedidoError`, no se invoca `AIProvider`

### 15.4 Tests e2e de HTTP

**Objetivo:** verificar que el contrato HTTP funciona.

Se levanta el servidor Fastify completo con composición real pero DB in-memory. Se hacen requests HTTP reales con `supertest`.

Cubrir al menos:

- Flujo completo registro → login → subir CV → optimizar → descargar PDF
- Errores de autenticación
- Errores de validación

### 15.5 Cobertura objetivo

- Dominio: 90%+
- Casos de uso: 80%+
- Controllers/adapters: 50%+ (lo importante ya está probado en las capas de abajo)

---

## 16. Plan de implementación por fases

Orden **estricto**. No saltar fases. Cada fase termina con commits limpios y tests pasando.

### Fase 0 — Setup del monorepo (1 día)

1. Inicializar repositorio Git y crear `package.json` raíz
2. Instalar Turborepo: `pnpm add -Dw turbo`
3. Crear `pnpm-workspace.yaml` y `turbo.json`
4. Crear carpetas `apps/` y `packages/`
5. Inicializar workspace compartidos:
   - `packages/shared-types` — tipos DTO compartidos
   - `packages/eslint-config` — config ESLint compartida
   - `packages/tsconfig` — configs base de TypeScript
6. Inicializar `apps/backend` con Fastify + TypeScript
7. Inicializar `apps/frontend` con Next.js + Tailwind + shadcn/ui
8. Configurar ESLint, Prettier, Vitest en los apps (extendiendo de packages)
9. Configurar Husky + commitlint en la raíz
10. `docker-compose.yml` con MongoDB en la raíz
11. README inicial explicando estructura

**Entregables:**

- `pnpm install` desde la raíz instala todas las deps de ambos apps
- `pnpm dev` levanta backend (puerto 3001) y frontend (puerto 3000) en paralelo con Turborepo
- `pnpm test` corre tests de todos los workspaces
- `pnpm lint` corre lint en todos los workspaces
- Turborepo cachea resultados entre ejecuciones

**Comandos útiles desde la raíz:**

```bash
pnpm install                          # instalar deps de todo el monorepo
pnpm dev                              # levantar todos los apps
pnpm --filter @aplyra/backend dev     # solo backend
pnpm --filter @aplyra/frontend dev    # solo frontend
pnpm --filter @aplyra/backend add zod # añadir dep a un workspace específico
pnpm test                             # tests de todos
pnpm build                            # build de todos (usa caché de Turbo)
```

### Fase 1 — Dominio puro (3-4 días)

Implementar **todas** las entidades, value objects, servicios de dominio y errores. Todo con tests unitarios.

**Orden sugerido:**

1. Value objects básicos (Email, Password, MatchScore, IDs)
2. Value objects compuestos (DatosPersonales, Experiencia, etc.)
3. Entidades (Usuario, Curriculum, OfertaTrabajo, AnalisisMatch, CurriculumOptimizado)
4. Servicios de dominio (CalculadorMatch, ExtractorKeywords, ValidadorIntegridadCV)
5. Errores de dominio

**Criterio de fin de fase:** tests de dominio al 90% de cobertura. `pnpm test:unit` pasa todo.

**IMPORTANTE:** en esta fase NO se importa nada externo. Verificable con un check: ningún archivo de `src/domain/` tiene imports fuera de `src/domain/`.

### Fase 2 — Aplicación (3 días)

1. Definir todas las interfaces en `application/ports/`
2. Implementar todos los casos de uso
3. Implementar repositorios `InMemory*` para tests
4. Crear fakes de `AIProvider`, `PDFGenerator`, etc.
5. Tests de integración por caso de uso

**Criterio de fin de fase:** `pnpm test:integration` pasa todo.

### Fase 3 — Infraestructura (3-4 días)

1. Configuración MongoDB + cliente
2. Implementar repositorios Mongo (uno por uno, con sus mappers)
3. Implementar `OpenAIProvider`
4. Implementar `GeminiProvider` (opcional pero recomendado para lucir OCP)
5. Implementar `PDFCVParser` y `DOCXCVParser`
6. Implementar `PuppeteerPDFGenerator`
7. Implementar `BcryptPasswordHasher` y `JWTTokenGenerator`

**Criterio de fin:** cada adaptador tiene al menos un test de integración contra su tecnología real (Mongo en memoria de testcontainers, OpenAI mock, etc.).

### Fase 4 — HTTP (2 días)

1. Setup Fastify
2. `container.ts` con composición completa
3. Middlewares: auth, errorHandler
4. Controllers por recurso
5. Rutas y schemas de validación con zod
6. Tests e2e del flujo completo

**Criterio de fin:** puedes usar Postman/Thunder Client para registrar un usuario, subir un CV, optimizarlo y descargar el PDF.

### Fase 5 — Frontend (3-4 días)

1. Setup Next.js + Tailwind + shadcn/ui
2. Landing page
3. Flujo de auth (registro, login, logout)
4. Dashboard con layout
5. Subir CV (drag & drop + manual)
6. Pantalla de optimización (análisis + generación)
7. Historial
8. Descarga de PDF

**Criterio de fin:** usuario puede completar el flujo principal desde el navegador.

### Fase 6 — Refactor y pulido (2 días)

1. Revisar el historial: ¿se nota la arquitectura?
2. Commits explícitos de refactor que mejoren claridad
3. Pulido visual del frontend
4. README completo con diagramas
5. Screenshots y/o GIF demostrativo
6. Deploy (opcional pero recomendado: Railway, Render, o Vercel + Railway)

**Entregable final:** repositorio público en GitHub con README que explica la arquitectura, con video corto de demostración.

### Tiempo total estimado: 17-20 días de trabajo enfocado

---

## 17. Variables de entorno

### 17.1 Backend (`apps/backend/.env`)

```bash
# Server
NODE_ENV=development
PORT=3001
API_PREFIX=/api/v1

# MongoDB
MONGODB_URI=mongodb://localhost:27017/aplyra
MONGODB_DB_NAME=aplyra

# JWT
JWT_SECRET=cambiar-en-produccion-string-aleatorio-largo
JWT_EXPIRES_IN=7d

# OpenAI
OPENAI_API_KEY=sk-...
OPENAI_MODEL=gpt-4o-mini

# Gemini (opcional, para demostrar OCP)
GEMINI_API_KEY=...

# AI Provider activo (decide cuál se inyecta en el container)
AI_PROVIDER=openai

# CORS
CORS_ORIGIN=http://localhost:3000

# Rate limiting
RATE_LIMIT_MAX=100
RATE_LIMIT_WINDOW=60000

# Uploads
MAX_UPLOAD_SIZE_MB=5
```

### 17.2 Frontend (`apps/frontend/.env.local`)

```bash
NEXT_PUBLIC_API_URL=http://localhost:3001/api/v1
```

### 17.3 `.env.example`

Ambos apps deben tener un `.env.example` versionado en su propia carpeta, con las claves (sin valores secretos) y comentarios sobre cada variable.

**Nota sobre Turborepo:** si necesitas que Turborepo invalide la caché cuando cambian variables de entorno, declara las que importan en `turbo.json` bajo la key `globalEnv` o por task en `env`. Ejemplo:

```json
{
  "globalEnv": ["NODE_ENV"],
  "tasks": {
    "build": {
      "env": ["MONGODB_URI", "JWT_SECRET", "OPENAI_API_KEY"]
    }
  }
}
```

---

## 18. Criterios de aceptación

Para considerar el proyecto terminado:

### 18.1 Funcionales

- [ ] Usuario puede registrarse con email y contraseña
- [ ] Usuario puede iniciar sesión y recibir token JWT
- [ ] Usuario puede subir CV en PDF y el sistema extrae datos
- [ ] Usuario puede subir CV en DOCX y el sistema extrae datos
- [ ] Usuario puede crear CV manualmente llenando formulario
- [ ] Usuario puede pegar oferta y ver análisis de match antes de optimizar
- [ ] Usuario puede generar CV optimizado y ver comparativa de scores
- [ ] Usuario puede descargar CV optimizado en PDF
- [ ] Usuario puede ver historial de sus optimizaciones
- [ ] Sistema impide generar optimización si se excede el límite mensual
- [ ] Sistema rechaza ofertas con menos de 100 palabras
- [ ] Sistema detecta y rechaza optimizaciones donde la IA inventó datos

### 18.2 Arquitectónicos

- [ ] Ningún archivo en `domain/` importa algo fuera de `domain/`
- [ ] Ningún caso de uso importa una clase concreta de `infrastructure/`
- [ ] Todas las interfaces de puertos viven en `application/ports/`
- [ ] Existe al menos un puerto con 2 adaptadores (ej: AIProvider con OpenAI y Gemini)
- [ ] El composition root (`container.ts`) es el único lugar donde se instancian adaptadores concretos
- [ ] Los controllers no contienen lógica de negocio
- [ ] Los errores de dominio no conocen HTTP status codes

### 18.3 SOLID documentado

- [ ] README lista un ejemplo de cada principio SOLID con archivo/clase específica
- [ ] Cada principio tiene un commit asociado en el historial

### 18.4 Clean Code

- [ ] ESLint y Prettier pasan sin warnings
- [ ] Sin código comentado
- [ ] Sin `TODO` sin issue asociado
- [ ] Funciones de máximo 20 líneas (salvo excepciones justificadas)
- [ ] Nombres de dominio en español, consistentes

### 18.5 Tests

- [ ] Cobertura de dominio > 90%
- [ ] Cobertura de casos de uso > 80%
- [ ] Al menos 1 test e2e del flujo completo
- [ ] Todos los tests pasan en CI (GitHub Actions)

### 18.6 Refactor visible

- [ ] Al menos 5 commits de tipo `refactor:` en el historial
- [ ] Cada uno ilustra una mejora arquitectónica clara
- [ ] El README narra la evolución arquitectónica

### 18.7 Entrega

- [ ] Repositorio público en GitHub (o GitLab) con README completo
- [ ] Diagrama del hexágono incluido
- [ ] Instrucciones claras de setup local
- [ ] Video corto (2-3 min) de demostración o screenshots animados
- [ ] Deploy funcional (recomendado, no estrictamente obligatorio)

---

## Anexo A — Preguntas que se harán en sustentación

Ten respuestas listas para:

1. ¿Por qué arquitectura hexagonal y no otra (clean, layered, DDD)?
2. Muéstrame un archivo del dominio. ¿Qué importa? ¿Qué prueba esto?
3. Si cambio OpenAI por Anthropic, ¿qué archivos modifico? Demuéstralo.
4. ¿Dónde aplicas cada principio SOLID? Muéstrame el código.
5. ¿Cuál es la diferencia entre un puerto y un adaptador en tu proyecto?
6. ¿Qué regla de negocio está más claramente protegida en el dominio?
7. Muéstrame un commit de refactor y explícame qué mejoraste.
8. ¿Por qué no usas Mongoose? (Respuesta: porque Mongoose acopla el modelo al driver; el driver oficial permite mantener el dominio libre).
9. ¿Cómo testeas sin depender de OpenAI ni de Mongo?
10. ¿Cuál es el invariante más importante del dominio? (Respuesta probable: la integridad del CV optimizado — la IA no puede inventar datos.)

---

## Anexo B — Referencias recomendadas

**Libros:**

- Eric Evans — _Domain-Driven Design_
- Vaughn Vernon — _Implementing Domain-Driven Design_
- Robert C. Martin — _Clean Architecture_ y _Clean Code_
- Martin Fowler — _Refactoring_
- Alistair Cockburn — Artículo original de Hexagonal Architecture

**Recursos web:**

- https://alistair.cockburn.us/hexagonal-architecture/
- https://herbertograca.com/2017/11/16/explicit-architecture-01-ddd-hexagonal-onion-clean-cqrs-how-i-put-it-all-together/
- https://blog.cleancoder.com/uncle-bob/2012/08/13/the-clean-architecture.html

---

## Anexo C — Checklist para cada Pull Request

Antes de hacer merge de cualquier PR:

- [ ] Los tests pasan localmente
- [ ] No hay archivos en `domain/` importando fuera del dominio
- [ ] No hay lógica de negocio en controllers
- [ ] Las nuevas interfaces viven en `application/ports/`, no en infraestructura
- [ ] Los nombres siguen las convenciones
- [ ] Los commits siguen Conventional Commits
- [ ] Si aplica, README actualizado

---

_Documento generado como especificación técnica de referencia para el desarrollo de Aplyra._
_Versión 1.0 — Abril 2026_
