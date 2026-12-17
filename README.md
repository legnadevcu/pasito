# Pasito

App web instalable (PWA) en español para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. En la **Etapa 1** funciona para una sola persona con todos los datos guardados en el navegador: sin servidor ni cuentas.

> **Estado:** repositorio en preparación. La especificación completa está en [`Task.md`](./Task.md) y la documentación base (README, AGENTS y NOTAS) ya está creada. La implementación de la Etapa 1 empieza por la Fase 0 en `frontend/`.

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
├── frontend/           # App Pasito: Vite + React + TypeScript (Etapa 1)
│   ├── AGENTS.md
│   └── README.md
└── backend/            # Reservado para la API REST (Etapa 3)
    ├── AGENTS.md
    └── README.md
```

## Puesta en marcha (Etapa 1)

Cuando el proyecto esté generado en `frontend/` (Fase 0 de `Task.md`), los comandos serán:

```bash
cd frontend
npm install
npm run dev     # desarrollo
npm run build   # compilación de producción
npm test        # tests (Vitest + React Testing Library)
```

Requisitos: Node.js LTS y npm (versiones exactas a definir en la Fase 0).

## Etapas del producto

| Etapa | Alcance | Estado |
| --- | --- | --- |
| 1 | Una sola persona, datos en el navegador, PWA instalable, copia de seguridad JSON. | En preparación (Fase 0 pendiente) |
| 2 | Plantillas de metas con actividades sugeridas. | Guía en `Task.md` |
| 3 | Registro de usuarios, backend Fastify + PostgreSQL y sincronización. | Guía en `Task.md`; carpeta `backend/` reservada |
| 4 | Agente de IA con función intermediaria en el servidor y versión de escritorio (Tauri/Electron). | Guía en `Task.md` |

## Fuera de alcance de la Etapa 1

Cuentas de usuario, servidor, base de datos, sincronización entre dispositivos, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio.

## Despliegue

La app se despliega en un hosting estático gratuito (GitHub Pages, Cloudflare Pages o Netlify) en la Fase 8, con fallback de SPA para que las rutas no den 404 al recargar. El README se actualizará con la URL y los pasos concretos cuando esté publicado.

## Próximo paso

Fase 0: crear el proyecto Vite + React + TypeScript en `frontend/` según la sección 8 de `Task.md` y [`frontend/AGENTS.md`](./frontend/AGENTS.md).
