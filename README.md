# Pasito

App web instalable (PWA) en español para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. En la **Etapa 1** funciona para una sola persona con todos los datos guardados en el navegador: sin servidor ni cuentas.

La **Etapa 1** está implementada en `frontend/` (Fases 0 a 8 completas) y publicada en **[legnadevcu.github.io/pasito](https://legnadevcu.github.io/pasito/)**. La **Etapa 2** (plantillas de metas) también está implementada.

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
| 1 | Una sola persona, datos en el navegador, PWA instalable, copia de seguridad JSON. | Implementada y publicada en GitHub Pages |
| 2 | Plantillas de metas con actividades sugeridas. | Implementada en `frontend/` |
| 3 | Registro de usuarios, backend Fastify + PostgreSQL y sincronización. | Guía en `Task.md`; carpeta `backend/` reservada |
| 4 | Agente de IA con función intermediaria en el servidor y versión de escritorio (Tauri/Electron). | Guía en `Task.md` |

## Fuera de alcance de la Etapa 1

Cuentas de usuario, servidor, base de datos, sincronización entre dispositivos, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio.

## Despliegue

La app está publicada en **GitHub Pages**: <https://legnadevcu.github.io/pasito/>.

El despliegue es automático: el workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) corre los tests y el build de `frontend/` en cada push a `main`, copia `index.html` a `404.html` como fallback de SPA y publica `frontend/dist` en GitHub Pages. La base de Vite es `/pasito/` (ver [`frontend/README.md`](./frontend/README.md#despliegue)).

## Próximos pasos

- Continuar con las etapas siguientes según `Task.md`.
