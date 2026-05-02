# Diseño e Implementación de una Aplicación Web Moderna con Arquitectura Hexagonal, Código Limpio, Refactoring y Principios SOLID

**Caso de estudio: Aplyra — Plataforma de Optimización de Currículums para Sistemas ATS**

---

## Datos de la entrega

| Campo            | Valor                                                               |
| ---------------- | ------------------------------------------------------------------- |
| Asignatura       | Tópicos Especiales                                                  |
| Programa         | Ingeniería de Sistemas                                              |
| Universidad      | Universidad de Cartagena                                            |
| Estudiante       | Edgar Matos                                                         |
| Repositorio      | <https://github.com/edgar-matos/aplyra> _(reemplazar con URL real)_ |
| Fecha de entrega | Mayo 2026                                                           |

---

## Resumen

El presente documento describe el diseño e implementación de **Aplyra**, una aplicación web full-stack que permite a un usuario adaptar su currículum vitae (CV) a una oferta laboral concreta. La aplicación recibe el perfil profesional del usuario y la descripción de la vacante, analiza el grado de coincidencia mediante un servicio de inteligencia artificial, reescribe el CV resaltando las competencias relevantes — sin inventar experiencia — y entrega un PDF descargable. El proyecto se desarrolló bajo **arquitectura hexagonal** (puertos y adaptadores) en el backend, separando estrictamente el dominio de negocio de los detalles tecnológicos. Adicionalmente se aplicaron de forma sistemática los principios **SOLID**, prácticas de **Código Limpio** y **refactoring incremental** evidenciado en el historial de versionamiento. El sistema cuenta con 196 pruebas automatizadas (unitarias, de integración y end-to-end) que validan la lógica de dominio y los flujos críticos del usuario.

**Palabras clave:** arquitectura hexagonal, puertos y adaptadores, principios SOLID, código limpio, refactoring, TypeScript, Fastify, Next.js, MongoDB, ATS, generación asistida por IA.

---

## 1. Introducción

El desarrollo de software contemporáneo enfrenta un desafío recurrente: la rápida evolución de las tecnologías de infraestructura (bases de datos, frameworks web, proveedores de IA, sistemas de mensajería, motores de plantillas) frente a la relativa estabilidad de las reglas de negocio. Cuando el dominio de negocio queda **acoplado** a un framework o a un motor concreto, cualquier migración tecnológica obliga a reescribir lógica esencial, multiplicando el costo de mantenimiento y aumentando el riesgo de regresiones.

La **arquitectura hexagonal**, propuesta por Alistair Cockburn en 2005, ofrece una respuesta a este problema mediante la separación entre el **núcleo de la aplicación** (dominio + casos de uso) y los **adaptadores tecnológicos** (HTTP, bases de datos, proveedores externos), comunicados a través de **puertos** (interfaces abstractas). Combinada con los principios **SOLID** y las prácticas de **Código Limpio** y **refactoring continuo**, permite construir sistemas mantenibles, testeables y extensibles.

Este documento presenta Aplyra como caso de estudio donde estos principios no fueron tratados como teoría desacoplada de la implementación, sino como **reglas no negociables** que determinaron la estructura del repositorio, la dirección de las dependencias y la estrategia de pruebas.

---

## 2. Problema y justificación

### 2.1 Contexto

Aproximadamente el 75 % de los currículums que reciben las grandes empresas son filtrados de forma automática por sistemas conocidos como **ATS** (_Applicant Tracking Systems_) antes de ser leídos por una persona. Estos sistemas examinan el documento en busca de **palabras clave específicas** para cada oferta. Como consecuencia, dos candidatos con el mismo perfil real pueden obtener resultados muy distintos según cómo redacten su CV: el que adapta su lenguaje a la vacante avanza, y el que envía un CV genérico es descartado sin retroalimentación.

Las personas que más sufren este sesgo son los **estudiantes universitarios** y los **profesionales en transición de carrera**, que aplican a decenas de ofertas con un único CV genérico y no entienden por qué nunca reciben respuesta.

### 2.2 Problema seleccionado

> _¿Cómo asistir a un candidato para que su currículum supere los filtros automáticos de selección de personal sin recurrir a la mentira ni perder horas de trabajo manual por cada postulación?_

### 2.3 Por qué el problema justifica una arquitectura hexagonal

Tres características del problema obligan a una separación estricta entre dominio e infraestructura:

1. **Reglas de negocio estables y críticas.** El núcleo del producto (qué se considera una optimización válida, qué define que el CV es íntegro, qué representa un "match" entre CV y oferta) debe poder probarse y razonarse de forma independiente al proveedor de IA del momento.
2. **Tecnología de IA volátil.** En menos de un año el ecosistema pasó de OpenAI GPT-4 como estándar a múltiples proveedores compitiendo (Anthropic Claude, Google Gemini, Mistral). Acoplar el dominio a un proveedor concreto implicaría migraciones costosas.
3. **Garantía de veracidad.** El sistema debe **rechazar** cualquier salida de la IA que invente experiencia que el usuario no haya declarado. Esta regla es de **dominio**, no de infraestructura, y debe poder validarse incluso si mañana se cambia el proveedor de IA o el motor de PDF.

---

## 3. Marco teórico

### 3.1 Arquitectura Hexagonal (Puertos y Adaptadores)

La arquitectura hexagonal, también llamada **puertos y adaptadores**, organiza el código en tres anillos concéntricos:

| Anillo              | Contenido                                                                                     | Conoce a...                   |
| ------------------- | --------------------------------------------------------------------------------------------- | ----------------------------- |
| **Dominio**         | Entidades, value objects, servicios de dominio, reglas e invariantes de negocio.              | A nadie. Es el centro.        |
| **Aplicación**      | Casos de uso (orquestación) y **puertos** (interfaces abstractas hacia el exterior).          | Solo al dominio.              |
| **Infraestructura** | **Adaptadores** que implementan los puertos: persistencia, HTTP, IA, archivos, autenticación. | A la aplicación y al dominio. |

La regla fundamental es la **dirección de las dependencias**: siempre apuntan hacia el centro. El dominio nunca importa de aplicación ni de infraestructura; la aplicación nunca importa de infraestructura. Cualquier cambio tecnológico se resuelve sustituyendo un adaptador, no tocando el dominio.

### 3.2 Principios SOLID

| Principio                         | Definición operativa                                                                          |
| --------------------------------- | --------------------------------------------------------------------------------------------- |
| **S** — Responsabilidad Única     | Una clase o módulo tiene una sola razón para cambiar.                                         |
| **O** — Abierto/Cerrado           | El software está abierto a la extensión y cerrado a la modificación.                          |
| **L** — Sustitución de Liskov     | Las subtipos deben ser sustituibles por sus tipos base sin romper el comportamiento esperado. |
| **I** — Segregación de Interfaces | Los clientes no deben depender de métodos que no usan.                                        |
| **D** — Inversión de Dependencias | Los módulos de alto nivel dependen de abstracciones, no de detalles concretos.                |

### 3.3 Código Limpio

Conjunto de prácticas propuestas por Robert C. Martin orientadas a maximizar la legibilidad: **nombres expresivos**, **funciones cortas con un solo nivel de abstracción**, **ausencia de comentarios redundantes**, **manejo explícito de errores** y **eliminación temprana de duplicación**.

### 3.4 Refactoring

Disciplina que consiste en mejorar la estructura interna del código **sin alterar su comportamiento externo observable**, respaldada por una suite de pruebas automatizadas. El refactor se evidencia en el historial de versionamiento mediante commits explícitamente marcados (`refactor:` en convención _Conventional Commits_).

---

## 4. Solución propuesta

### 4.1 Producto: Aplyra

Aplyra recibe el CV estructurado del usuario (datos personales, experiencia, educación, habilidades, idiomas, certificaciones) y la descripción de una oferta laboral. A partir de ello:

1. **Analiza** la coincidencia mediante un servicio de IA que produce un score (0–100), keywords detectadas, fortalezas, brechas, plan de acción priorizado, riesgos ATS, skills transferibles y preguntas probables de entrevista.
2. **Reescribe** el CV en formato JSON estructurado, conservando estrictamente las experiencias, fechas y habilidades del original (whitelist explícita) e incorporando las keywords pertinentes.
3. **Valida** que la salida no incluya experiencia inventada, mediante un servicio de dominio.
4. **Renderiza** el CV optimizado a PDF en una de tres plantillas (Clásica, Moderna, Harvard).

### 4.2 Stack tecnológico

| Capa                  | Tecnología                                   | Justificación                                                                        |
| --------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------ |
| **Lenguaje**          | TypeScript 5.6 (estricto)                    | Tipado estático que refuerza los contratos del dominio.                              |
| **Backend**           | Fastify 5.8                                  | Framework HTTP de alto rendimiento, _plugin-based_, integración nativa con esquemas. |
| **Validación**        | Zod 3.23                                     | Validación declarativa en el borde HTTP, fuera del dominio.                          |
| **Base de datos**     | MongoDB 6.10                                 | Documental, alineado con la naturaleza estructurada pero flexible del CV.            |
| **Pruebas**           | Vitest 2.1                                   | Runner moderno con soporte de ESM, mocks y cobertura.                                |
| **Frontend**          | Next.js 14.2 (App Router) + React 18.3       | Renderizado híbrido, ruteo basado en filesystem, ecosistema maduro.                  |
| **Estilos**           | Tailwind CSS                                 | Utilidades atómicas, consistencia visual.                                            |
| **IA**                | Google Gemini 2.5-flash y OpenAI GPT-4o-mini | Dos adaptadores intercambiables vía variable de entorno.                             |
| **Generación de PDF** | Puppeteer                                    | Renderizado server-side a partir de HTML, fidelidad tipográfica.                     |
| **Monorepo**          | pnpm Workspaces + Turborepo                  | Caché de tareas, aislamiento por workspace.                                          |

### 4.3 Estructura de carpetas (backend)

```
apps/backend/src/
├── domain/                 # Núcleo: sin dependencias hacia afuera
│   ├── entities/           # Usuario, Curriculum, OfertaTrabajo, CurriculumOptimizado, ...
│   ├── value-objects/      # Email, Password, MatchScore, ContenidoCV, Plantilla, ...
│   ├── services/           # CalculadorMatch, ValidadorIntegridadCV, ComparadorCV, ...
│   └── errors/             # DomainError + jerarquía específica
├── application/            # Casos de uso y puertos
│   ├── ports/              # Interfaces hacia infraestructura
│   ├── use-cases/          # Orquestadores: RegistrarUsuario, GenerarCurriculumOptimizado, ...
│   └── policies/           # Políticas transversales (autorización)
├── infrastructure/         # Adaptadores concretos
│   ├── ai/                 # GeminiProvider, OpenAIProvider, GeminiAnalizadorMatch, ...
│   ├── persistence/        # MongoDB repositories y mappers
│   ├── parsers/            # PDFCVParser, DOCXCVParser, AICVParser
│   ├── pdf-generation/     # PuppeteerPDFGenerator
│   └── security/           # BcryptPasswordHasher, JWTTokenGenerator
├── interfaces/http/        # Controladores Fastify, rutas, middlewares, presenters
└── shared/                 # Container (composition root) y configuración
```

### 4.4 Estructura del frontend

```
apps/frontend/src/
├── app/                    # App Router de Next.js
│   ├── (auth)/             # /login, /register
│   ├── dashboard/          # /dashboard, /perfil, /optimizar, /historial
│   └── onboarding/         # Wizard de captura de perfil
├── components/             # UI reutilizable (Button, Card, Input, Sidebar, ...)
├── lib/                    # api-client, helpers de descarga, types
├── hooks/                  # useApiError, useApiToken
└── contexts/               # AuthContext
```

### 4.5 Diagrama de capas y flujo de dependencias

```
                ┌─────────────────────────────────────────┐
                │           interfaces/http               │
                │  (Fastify routes, controllers, schemas) │
                └─────────────────┬───────────────────────┘
                                  │ usa
                                  ▼
                ┌─────────────────────────────────────────┐
                │             application                 │
                │  ┌───────────────┐   ┌───────────────┐  │
                │  │  use-cases    │──▶│    ports      │  │
                │  └───────────────┘   └───────┬───────┘  │
                └─────────────────┬────────────┼──────────┘
                                  │ usa        │ es implementado por
                                  ▼            ▼
                ┌──────────────────────┐   ┌──────────────────────┐
                │       domain         │   │   infrastructure     │
                │ entities, VO,        │   │ Mongo, Gemini, OpenAI│
                │ services, errors     │   │ Puppeteer, JWT, ...  │
                └──────────────────────┘   └──────────────────────┘
```

La flecha clave es **`infrastructure` implementa los `ports` definidos en `application`**: la dirección de la dependencia se invierte para que el dominio no conozca la infraestructura (Inversión de Dependencias).

---

## 5. Aplicación de la Arquitectura Hexagonal

### 5.1 Puertos definidos

El proyecto define **15 puertos** en `apps/backend/src/application/ports/`, entre ellos:

| Puerto                           | Adaptadores que lo implementan                                |
| -------------------------------- | ------------------------------------------------------------- |
| `AIProvider`                     | `GeminiProvider`, `OpenAIProvider`                            |
| `AnalizadorMatchIA`              | `GeminiAnalizadorMatch`, `OpenAIAnalizadorMatch`              |
| `AsesorMatchIA`                  | `GeminiAsesorMatch`, `OpenAIAsesorMatch`                      |
| `CVParser`                       | `PDFCVParser`, `DOCXCVParser`, `CVParserFacade`, `AICVParser` |
| `CVTextExtractor`                | `GeminiCVTextExtractor`, `OpenAICVTextExtractor`              |
| `UsuarioRepository`              | `MongoUsuarioRepository`, `InMemoryUsuarioRepository` (tests) |
| `CurriculumOptimizadoRepository` | `MongoCurriculumOptimizadoRepository`, `InMemory...`          |
| `PDFGenerator`                   | `PuppeteerPDFGenerator`                                       |
| `PasswordHasher`                 | `BcryptPasswordHasher`                                        |
| `TokenGenerator`                 | `JWTTokenGenerator`                                           |
| `GoogleAuthVerifier`             | `GoogleAuthLibraryVerifier`                                   |
| `HashCalculator`                 | `SHA256HashCalculator`                                        |

Cada uno declara únicamente lo que **el caso de uso necesita** del exterior, sin filtrar detalles tecnológicos.

### 5.2 Composition Root

El cableado entre puertos y adaptadores ocurre en un único lugar: `apps/backend/src/shared/container.ts`. Este archivo:

- Construye los repositorios concretos de MongoDB.
- Selecciona el proveedor de IA según `AI_PROVIDER` (gemini | openai).
- Inyecta las dependencias en cada caso de uso vía constructor.
- Provee al servidor HTTP un objeto `Container` con los casos de uso ya instanciados.

Ningún caso de uso `new`-ea infraestructura: la recibe inyectada. Esto permite reemplazar Mongo por una implementación en memoria sin modificar una sola línea de los casos de uso, lo cual se aprovecha en las pruebas.

### 5.3 Ejemplo de inversión de dependencias

```typescript
// application/use-cases/AnalizarMatch.ts
export class AnalizarMatch {
  constructor(
    private readonly deps: {
      curriculums: CurriculumRepository; // puerto
      ofertas: OfertaTrabajoRepository; // puerto
      calculador: CalculadorDeMatch; // servicio de dominio
      analizadorIA?: AnalizadorMatchIA; // puerto opcional
      asesorIA?: AsesorMatchIA; // puerto opcional
    },
  ) {}
  // ...
}
```

El caso de uso depende de **abstracciones** (`CurriculumRepository`, `AnalizadorMatchIA`), no de `MongoCurriculumRepository` ni de `GeminiAnalizadorMatch`. Los adaptadores concretos se eligen en el `container.ts` según la configuración del entorno.

---

## 6. Aplicación de los principios SOLID

### 6.1 S — Responsabilidad Única

Cada caso de uso tiene **una sola razón para cambiar**.

| Caso de uso                   | Responsabilidad                                                    |
| ----------------------------- | ------------------------------------------------------------------ |
| `RegistrarUsuario`            | Crear un nuevo usuario validando email único y hash de contraseña. |
| `AutenticarUsuario`           | Verificar credenciales y emitir token.                             |
| `GuardarPerfil`               | Persistir o actualizar el CV base del usuario.                     |
| `CrearOferta`                 | Registrar una oferta laboral y extraer sus keywords.               |
| `AnalizarMatch`               | Producir el análisis de encaje entre CV y oferta.                  |
| `GenerarCurriculumOptimizado` | Reescribir el CV adaptado a la oferta.                             |
| `DescargarCurriculumPDF`      | Renderizar a PDF un CV optimizado.                                 |
| `ListarHistorialCurriculums`  | Listar las optimizaciones del usuario.                             |
| `ConsultarLimiteUso`          | Reportar el cupo mensual y consumo actual.                         |

Los **value objects** del dominio encapsulan invariantes específicas: `Email` valida el formato, `Password` exige longitud mínima, `MatchScore` restringe el rango 0–100, `Plantilla` admite solo los identificadores válidos. Cada uno cambia por una sola razón.

### 6.2 O — Abierto/Cerrado

Agregar un nuevo proveedor de IA **no requiere modificar** el caso de uso `GenerarCurriculumOptimizado`. Solo implica:

1. Crear una nueva clase `AnthropicProvider implements AIProvider`.
2. Agregar la rama correspondiente en `construirAIProvider(env)` del container.

El historial de commits muestra exactamente este patrón cuando se introdujo Gemini sobre el OpenAI ya existente:

```
9b5a982 feat(infra): add Gemini provider — demonstrates OCP
60ace1b feat(infra): add OpenAI provider with structured JSON prompt
```

### 6.3 L — Sustitución de Liskov

Los adaptadores son **intercambiables sin romper el contrato**. Se demuestra de dos formas:

- En tiempo de ejecución: la variable `AI_PROVIDER` permite alternar entre Gemini y OpenAI sin cambios de código.
- En tiempo de prueba: los tests usan `FakeAIProvider`, `InMemoryUsuarioRepository` y demás _fakes_ que cumplen el mismo contrato que los adaptadores de producción.

### 6.4 I — Segregación de Interfaces

Se evitaron interfaces gordas. Los puertos son específicos por caso de uso:

- `AnalizadorMatchIA` produce solo el análisis base (score + keywords).
- `AsesorMatchIA` produce el análisis estratégico detallado (veredicto, fortalezas, brechas, plan de acción).
- `CVParser` extrae datos estructurados desde un archivo binario.
- `CVTextExtractor` solo extrae texto plano.

Si el día de mañana se quiere reemplazar el proveedor de extracción de texto, no se está obligado a reescribir también el analizador de match.

### 6.5 D — Inversión de Dependencias

El patrón es uniforme en todo el backend: los módulos de alto nivel (casos de uso) dependen de **interfaces** definidas en `application/ports/`, y los módulos de bajo nivel (adaptadores) implementan esas interfaces. El sentido natural de "el caso de uso usa MongoDB" se invierte a "MongoDB cumple un contrato que el caso de uso definió".

---

## 7. Aplicación de Código Limpio

### 7.1 Convenciones adoptadas

- **Idioma del dominio en español.** Las entidades, value objects y casos de uso están nombrados en el lenguaje del negocio (`Usuario`, `OfertaTrabajo`, `CurriculumOptimizado`, `puedeGenerarOptimizacion`, `mismaIdentidad`). La infraestructura (Fastify, Mongo) se nombra en inglés por convención del ecosistema.
- **Funciones pequeñas, un solo nivel de abstracción.** Los casos de uso orquestan; cada paso delega a un servicio de dominio o a un puerto.
- **Sin comentarios redundantes.** Los comentarios solo aparecen donde explican un _por qué_ no obvio (por ejemplo, decisiones de seguridad o de coste de tokens en el IA).
- **Nombres expresivos sobre nombres cortos.** `obtenerMejoraPct()` antes que `getPct()`; `puedeGenerarOptimizacion()` antes que `canGen()`.
- **Errores tipados.** Toda condición de error de negocio extiende `DomainError` con un código y mensaje explícitos. El handler HTTP los traduce a códigos de estado adecuados.
- **Validación en el borde.** Los esquemas Zod validan el cuerpo de la petición antes de invocar al caso de uso; el dominio asume entradas válidas.

### 7.2 Ejemplo

```typescript
// domain/entities/Usuario.ts
puedeGenerarOptimizacion(ahora: Date = new Date()): boolean {
  const mes = mesReferencia(ahora);
  const usos = mes === this._mesActualReferencia ? this._usosMesActual : 0;
  return usos < this.limiteUsoMensual;
}
```

El nombre dice qué hace, los parámetros dicen qué necesita, el cuerpo es lineal y no requiere comentario.

---

## 8. Refactoring evidenciado en el historial

El proyecto adopta **Conventional Commits** y los commits de refactorización están marcados con el prefijo `refactor:`. Algunos ejemplos del historial:

| Commit    | Refactor realizado                                                                  | Motivo                                                                           |
| --------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| `4587f02` | `refactor(domain): replace EntityId static subscript access with module helpers`    | Eliminar acceso por subíndice estático en favor de funciones puras más legibles. |
| `08f4830` | `refactor(infra): unify ContenidoCV JSON serialization in ContenidoCVCodec`         | DRY: centralizar la (de)serialización en un único codec.                         |
| `ebb38f0` | `refactor(application): extract asegurarPropietario policy used by 5 use cases`     | Extraer una política transversal de autorización compartida.                     |
| `e42f832` | `refactor(http): replace manual JWT in /auth/me with ObtenerUsuarioActual use case` | Mover la decodificación del token al caso de uso correspondiente.                |
| `6aa6e73` | `refactor(http): extract Curriculum and CurriculumOptimizado presenters`            | Separar la representación HTTP del controlador.                                  |
| `123baa1` | `refactor(frontend): extract descargarPDFOptimizado helper and useApiError hook`    | Reutilización de lógica de descarga y manejo de errores.                         |
| `dac0a9b` | `refactor(application): replace multi-CV use cases with profile-centric ones`       | Simplificar el modelo: un usuario, un CV base.                                   |
| `3bcedd8` | `refactor(parsers): extract plain-text helpers from PDF/DOCX parsers`               | Extraer utilidades comunes a varios parsers.                                     |

Cada refactor estuvo respaldado por la suite de pruebas: ninguna de estas operaciones cambió el comportamiento observable del sistema.

---

## 9. Casos de uso principales (flujo del usuario)

1. **Registro y autenticación.** El usuario crea cuenta con email/contraseña (o Google) y recibe un JWT.
2. **Onboarding.** Wizard de cinco pasos que captura datos personales, experiencia, educación, skills e idiomas. Permite también importar CV en PDF/DOCX (parser heurístico con fallback a IA).
3. **Carga de oferta.** El usuario pega la descripción de una vacante (mínimo 100 palabras).
4. **Análisis previo.** Un servicio de IA produce score, keywords detectadas, fortalezas, brechas críticas, plan de acción priorizado, riesgos ATS, skills transferibles y preguntas probables de entrevista.
5. **Generación.** La IA reescribe el CV ajustándolo a la oferta. Un validador de dominio rechaza la salida si la IA introdujo experiencia, habilidades, educación o certificaciones que no estaban en el CV base. El sistema reintenta hasta tres veces con retroalimentación al modelo.
6. **Descarga del PDF.** El CV optimizado se renderiza con Puppeteer en la plantilla seleccionada (Clásica, Moderna o Harvard).
7. **Historial.** El usuario ve sus optimizaciones previas con título de la oferta, empresa, snippet y fecha relativa.

---

## 10. Pruebas automatizadas

El backend cuenta con **196 tests** distribuidos en 39 archivos:

| Tipo            | Cobertura                                                                                                                                   |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| **Unitarias**   | Value objects, entidades, servicios de dominio.                                                                                             |
| **Integración** | Casos de uso con repositorios en memoria y _fakes_ de IA.                                                                                   |
| **End-to-end**  | Flujo completo: registro → login → guardar perfil → crear oferta → analizar → generar → descargar PDF, ejecutado contra MongoDB en memoria. |

Las pruebas garantizan que la migración entre proveedores de IA, la reorganización del código o la incorporación de nuevos casos de uso no rompen el comportamiento existente, requisito imprescindible para refactorizar con confianza.

---

## 11. Despliegue y ejecución local

### 11.1 Requisitos

- Node.js ≥ 20
- pnpm 10.28
- MongoDB local o Atlas
- API key de Google Gemini o OpenAI

### 11.2 Pasos

```bash
# Instalar dependencias del monorepo
pnpm install

# Configurar variables de entorno
cp apps/backend/.env.example apps/backend/.env
# Completar MONGODB_URI, JWT_SECRET, GEMINI_API_KEY o OPENAI_API_KEY

# Levantar backend (4200) y frontend (8080) en paralelo
pnpm dev

# Ejecutar la suite de pruebas
pnpm test
```

---

## 12. Conclusiones

1. **La arquitectura hexagonal redujo el costo de adoptar nuevas tecnologías.** Migrar de un proveedor de IA a otro consistió en agregar una clase y modificar una variable de entorno, sin tocar los casos de uso ni el dominio.

2. **Las reglas críticas viven en el dominio.** La invariante "no inventar experiencia" está implementada en `ValidadorIntegridadCV` y se ejecuta sobre la salida de cualquier proveedor de IA, presente o futuro.

3. **Los principios SOLID demostraron su utilidad operativa.** La segregación de `AnalizadorMatchIA` y `AsesorMatchIA` permitió evolucionar el flujo de análisis a dos pasos sin modificar el caso de uso original; la inversión de dependencias permitió probar todo el sistema con fakes en memoria.

4. **El refactoring continuo respaldado por pruebas evitó la deuda técnica.** Los 196 tests permitieron extraer políticas, unificar serializaciones y reorganizar puertos sin temor a regresiones.

5. **El código limpio aceleró la incorporación de cambios.** Nombres en el lenguaje del negocio y funciones pequeñas redujeron el tiempo necesario para entender qué hacía cada parte del sistema.

6. **Limitaciones identificadas y trabajo futuro.** El componente de scoring heurístico que se ejecuta cuando la IA no responde (fallback) genera puntuaciones inestables y debería sustituirse por un modelo más robusto. La preview embebida del PDF generado y la diferenciación visual entre el CV original y el optimizado están en desarrollo. La cuota gratuita de Gemini (20 peticiones/día) limita las pruebas en local; debe migrarse a un plan con facturación para entornos productivos.

---

## 13. Referencias

- Cockburn, A. (2005). _Hexagonal Architecture_. <https://alistair.cockburn.us/hexagonal-architecture/>
- Martin, R. C. (2008). _Clean Code: A Handbook of Agile Software Craftsmanship_. Prentice Hall.
- Martin, R. C. (2017). _Clean Architecture: A Craftsman's Guide to Software Structure and Design_. Prentice Hall.
- Fowler, M. (2018). _Refactoring: Improving the Design of Existing Code_ (2.ª ed.). Addison-Wesley.
- Conventional Commits Specification v1.0.0. <https://www.conventionalcommits.org/>
- Documentación de Fastify. <https://fastify.dev/>
- Documentación de Next.js (App Router). <https://nextjs.org/docs/app>
- Google AI Studio — Gemini API. <https://ai.google.dev/>

---

## Anexo A — Inventario del dominio

**Entidades (6):** `Usuario`, `Curriculum`, `OfertaTrabajo`, `AnalisisMatch`, `CurriculumOptimizado`, `RegistroAnalisisMatch`.

**Value Objects (16):** `Email`, `Password`, `MatchScore`, `EntityId`, `UsuarioId`, `CurriculumId`, `OfertaId`, `CurriculumOptimizadoId`, `RegistroAnalisisMatchId`, `ContenidoCV`, `DatosPersonales`, `Experiencia`, `Educacion`, `Habilidad`, `Idioma`, `Certificacion`, `Plantilla`.

**Servicios de dominio (5):** `ExtractorKeywords`, `CalculadorMatch`, `ValidadorIntegridadCV`, `CalculadorSimilitudOfertas`, `ComparadorCV`.

**Casos de uso (15):** `RegistrarUsuario`, `AutenticarUsuario`, `AutenticarConGoogle`, `ObtenerUsuarioActual`, `ObtenerPerfil`, `GuardarPerfil`, `ImportarCVDesdeArchivo`, `CrearOferta`, `ListarOfertas`, `AnalizarMatch`, `GenerarCurriculumOptimizado`, `ListarHistorialCurriculums`, `ObtenerCurriculumOptimizado`, `DescargarCurriculumPDF`, `ConsultarLimiteUso`.

**Puertos (15):** ver tabla de la sección 5.1.

---

## Anexo B — Endpoints HTTP principales

| Método    | Ruta                          | Descripción                          |
| --------- | ----------------------------- | ------------------------------------ |
| POST      | `/api/v1/auth/register`       | Registro de usuario.                 |
| POST      | `/api/v1/auth/login`          | Autenticación con email/contraseña.  |
| POST      | `/api/v1/auth/google`         | Autenticación con cuenta Google.     |
| GET       | `/api/v1/auth/me`             | Datos del usuario autenticado.       |
| GET / PUT | `/api/v1/perfil`              | Lectura y escritura del CV base.     |
| POST      | `/api/v1/perfil/importar`     | Importar CV desde PDF/DOCX.          |
| POST      | `/api/v1/ofertas`             | Crear oferta laboral.                |
| GET       | `/api/v1/ofertas`             | Listar ofertas del usuario.          |
| POST      | `/api/v1/optimizar/analizar`  | Producir análisis previo (IA).       |
| POST      | `/api/v1/optimizar/generar`   | Generar CV optimizado y persistirlo. |
| GET       | `/api/v1/optimizar/historial` | Listar optimizaciones previas.       |
| GET       | `/api/v1/optimizar/:id`       | Detalle de un CV optimizado.         |
| GET       | `/api/v1/optimizar/:id/pdf`   | Descargar el PDF generado.           |
| GET       | `/api/v1/usuarios/limite-uso` | Cupo mensual y consumo.              |

Todas las rutas (excepto `/auth/*`) requieren `Authorization: Bearer <jwt>`.
