# @aplyra/mobile

App móvil de Aplyra (iOS + Android) construida con **Expo SDK 51** y **Expo Router** (file-based, espejo del App Router de Next.js que usa el web).

## Stack

- **Expo SDK 51** · React Native 0.74 · React 18
- **Expo Router** (rutas tipadas, file-based)
- **AsyncStorage** para persistir el JWT
- **react-native-svg** para el ScoreCircle (mismo lenguaje visual que el web)
- Mismos colores que `apps/frontend` (brand `#547A95`, gold `#C9A961`, ink `#1E2A38`)
- Comparte tipos con `@aplyra/shared-types`

## Estructura

```
apps/mobile/
├── app/                      Rutas (Expo Router)
│   ├── _layout.tsx           Root layout: SafeAreaProvider + AuthProvider
│   ├── index.tsx             Splash + redirect según auth
│   ├── (auth)/
│   │   ├── _layout.tsx
│   │   ├── login.tsx
│   │   └── register.tsx
│   └── (tabs)/
│       ├── _layout.tsx       Tab bar (Home · Optimizar · Historial · Perfil)
│       ├── index.tsx         Home con hero para pegar oferta
│       ├── optimizar.tsx     Flujo 1) oferta → 2) análisis → 3) generar
│       ├── historial.tsx     Lista con pull-to-refresh
│       └── perfil.tsx        Datos del usuario + cerrar sesión
├── src/
│   ├── components/           Button, Field, Card, Badge, ScoreCircle
│   ├── contexts/             AuthContext (espejo del web)
│   ├── lib/api-client.ts     Cliente fetch con JWT en AsyncStorage
│   └── theme/tokens.ts       Paleta, spacing, radius, shadows
└── app.json                  Expo config (apiUrl en extra)
```

## Cómo correrla

### Requisitos

- Node 20+
- Xcode (iOS) o Android Studio (Android) si quieres simulador
- O la app **Expo Go** en tu teléfono físico

### Primera vez

```bash
# Desde la raíz del monorepo
pnpm install
```

### Levantar el dev server

```bash
pnpm --filter @aplyra/mobile dev
```

Eso abre Metro con QR. Escanéalo desde **Expo Go** o presiona `i` (iOS sim) / `a` (Android sim).

### URL del backend

Por defecto la app apunta a `http://localhost:8080/api/v1` (definido en `app.json` → `extra.apiUrl`).

- **iOS Simulator**: `localhost` funciona — el backend en tu Mac es accesible.
- **Android Emulator**: usa `http://10.0.2.2:8080/api/v1` (IP especial del emulador hacia el host).
- **Dispositivo físico**: usa la IP de tu Mac en la LAN: `http://192.168.x.x:8080/api/v1`.

Para sobrescribir sin tocar `app.json`:

```bash
EXPO_PUBLIC_API_URL=http://192.168.1.33:8080/api/v1 pnpm --filter @aplyra/mobile dev
```

Recuerda configurar el backend para que acepte CORS desde el origen del cliente si lo levantas en otro host.

## Scripts

| Comando | Qué hace |
| --- | --- |
| `pnpm --filter @aplyra/mobile dev` | Metro + dev server |
| `pnpm --filter @aplyra/mobile ios` | Abre simulador iOS |
| `pnpm --filter @aplyra/mobile android` | Abre emulador Android |
| `pnpm --filter @aplyra/mobile lint` | ESLint (config `expo`) |
| `pnpm --filter @aplyra/mobile type-check` | `tsc --noEmit` |
| `pnpm --filter @aplyra/mobile build` | `expo export` (bundle estático multi-plataforma) |

## Decisiones de scope (MVP móvil)

Para que el primer release sea coherente y pequeño:

- **Login y registro funcionales** contra el mismo backend Fastify.
- **Onboarding del perfil base se hace en el web** (es un flujo de 5 pasos con países/regiones y subida de PDF/DOCX — no aporta valor refactorizarlo en RN para el MVP).
- **Optimizar** está completo: crea oferta, analiza (score + asesoría detallada), genera.
- **Descarga de PDF** queda como _next iteration_ (requiere `expo-file-system` + `expo-sharing` + endpoint que devuelva blob). La pantalla deja un placeholder honesto en vez de mentir.
- **Sin Google Sign-In aún** (requiere `expo-auth-session` y configurar bundle IDs).

## Coherencia con la arquitectura del monorepo

- Vive en `apps/mobile/` junto a `apps/frontend/` y `apps/backend/`.
- Está en `pnpm-workspace.yaml` (`apps/*`).
- Reusa `@aplyra/shared-types` para DTOs (mismo contrato del API).
- No depende de `@aplyra/eslint-config` porque la config Expo es la canónica para React Native (evita conflictos de plugins `react-native/no-inline-styles`, etc.).
