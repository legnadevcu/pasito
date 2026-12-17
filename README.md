# Pasito

App web instalable (PWA) en español para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. En la **Etapa 1** funciona para una sola persona con todos los datos guardados en el navegador: sin servidor ni cuentas.

La Etapa 1 está implementada en `frontend/` (Fases 0 a 7 completas y Fase 8 configurada; la publicación en un hosting está pendiente de credenciales).

## Documentación

| Documento | Contenido |
| --- | --- |
| [`Task.md`](./Task.md) | Especificación completa y autoritativa del producto, modelo de datos, reglas, pantallas y plan por fases. |
| [`frontend/README.md`](./frontend/README.md) | README de la app Pasito: uso, instalación, comandos, PWA y copia de seguridad. |
| [`backend/README.md`](./backend/README.md) | Backend previsto para la Etapa 3 (todavía no implementado). |
| [`AGENTS.md`](./AGENTS.md) | Reglas generales para agentes que trabajen en el repositorio. |
| [`frontend/AGENTS.md`](./frontend/AGENTS.md) | Guía detallada para agentes de frontend. |
| [`backend/AGENTS.md`](./backend/AGENTS.md) | Guía para agentes del backend futuro. |
| [`NOTAS.md`](./NOTAS.md) | Dudas abiertas y decisiones fuera de la especificación. |

## Estructura del repositorio

```text
stepwise-app/
├── Task.md             # Especificación del producto (fuente de verdad)
├── README.md           # Este archivo
├── AGENTS.md           # Reglas generales para agentes
├── NOTAS.md            # Dudas y decisiones abiertas
├── .gitignore
├── odd/                # Seguimiento del trabajo (documento de tarea de la Etapa 1)
├── frontend/           # App Pasito: Vite + React + TypeScript (Etapa 1)
│   ├── AGENTS.md
│   ├── README.md
│   ├── public/
│   └── src/
│       ├── domain/     # Lógica pura y tests
│       ├── data/       # DataRepository + LocalRepository (Dexie)
│       ├── features/   # Pantallas y flujos
│       ├── components/ # UI reutilizable
│       ├── state/      # Zustand (datos y temporizador)
│       └── test/
└── backend/            # Reservado para la API REST (Etapa 3)
    ├── AGENTS.md
    └── README.md
```

## Puesta en marcha (Etapa 1)

```bash
cd frontend
npm install
npm run dev       # desarrollo
npm run build     # compilación de producción -> dist/
npm run preview   # servir dist/ localmente
npm test          # tests (Vitest + React Testing Library)
```

Requisitos: Node.js LTS y npm (probado con Node 26 y npm 11).

## Etapas del producto

| Etapa | Alcance | Estado |
| --- | --- | --- |
| 1 | Una sola persona, datos en el navegador, PWA instalable, copia de seguridad JSON. | Implementada (publicación pendiente) |
| 2 | Plantillas de metas con actividades sugeridas. | Guía en `Task.md` |
| 3 | Registro de usuarios, backend Fastify + PostgreSQL y sincronización. | Guía en `Task.md`; carpeta `backend/` reservada |
| 4 | Agente de IA con función intermediaria en el servidor y versión de escritorio (Tauri/Electron). | Guía en `Task.md` |

## Fuera de alcance de la Etapa 1

Cuentas de usuario, servidor, base de datos, sincronización entre dispositivos, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio.

## Despliegue

El build estático de `frontend/dist` se puede publicar en un hosting estático gratuito (GitHub Pages, Cloudflare Pages o Netlify), con fallback de SPA para que las rutas no den 404 al recargar. Ver los pasos en [`frontend/README.md`](./frontend/README.md#despliegue). La publicación real está pendiente de credenciales de la cuenta de hosting.

## Próximos pasos

- Publicar la Etapa 1 en un hosting estático y anotar la URL en el README.
- Continuar con las etapas siguientes según `Task.md`.
