# Pasito — app de metas, calendario y rachas

Pasito es una app web que se usa desde el navegador como una web normal y que además se puede instalar como app (PWA). Sirve para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. La interfaz está en español.

La **Etapa 1** ya está implementada: funciona para una sola persona con todos los datos guardados en el navegador, sin servidor ni cuentas. La **Etapa 2** agrega plantillas de metas para empezar más rápido.

## Qué hace (Etapa 1)

- Registras una meta con relevancia y plazo; defines actividades con frecuencia y duración, y la app las coloca en el calendario.
- Cada día marcas lo que hiciste; lo pendiente aparece en “Pendientes” sin castigarte.
- Versión corta (mini-reto) de las actividades de 15 minutos o más cuando no hay ganas o energía.
- Temporizador para cualquier actividad o tarea, en bloque único o Pomodoro.
- Tareas secundarias sueltas y recordatorios locales.
- Rachas general y por meta, con días comodín.
- Todo se guarda en el navegador (IndexedDB con Dexie) y se puede exportar e importar una copia de seguridad en JSON.

## Plantillas de metas (Etapa 2)

Al crear una meta nueva, el formulario ofrece plantillas con metas comunes: **Aprender React**, **Preparar un examen** y **Ordenar mi espacio**. Cada una trae actividades sugeridas con frecuencia y duración; al elegirla se completan el título, la relevancia, el plazo sugerido y la lista de actividades. Puedes editar cualquier campo, desmarcar actividades antes de crear la meta o editarlas después desde el detalle de la meta. Las plantillas viven en [`src/domain/templates.ts`](./src/domain/templates.ts).

## Instalación y comandos

Desde `frontend/`:

```bash
npm install
npm run dev       # desarrollo (Vite)
npm run build     # compilación de producción (en dist/)
npm run preview   # servir la compilación localmente
npm test          # tests (Vitest + React Testing Library)
```

Requisitos: Node.js LTS y npm.

## Uso como PWA

`vite-plugin-pwa` genera el manifest, los iconos y el service worker. La app es instalable desde el navegador y también se puede usar como web normal. Las rutas funcionan al recargar la página (fallback de SPA al `index.html`).

## Datos y copia de seguridad

- Los datos viven solo en el navegador; no se envían a ningún servidor.
- Desde Ajustes se puede exportar e importar una copia de seguridad en JSON (validada con Zod) y borrar todos los datos (con confirmación).
- Los recordatorios usan notificaciones locales (Notification API) cuando la actividad o tarea tiene hora. Sin servidor no hay notificaciones push: los avisos funcionan con la app abierta o instalada y activa. La app muestra un aviso claro de esta limitación en Ajustes.

## Despliegue

La app está publicada en GitHub Pages: **<https://legnadevcu.github.io/pasito/>** (repositorio [`legnadevcu/pasito`](https://github.com/legnadevcu/pasito)).

- La base de Vite es `/pasito/` (`frontend/vite.config.ts`) y el manifest PWA usa `start_url` y `scope` `/pasito/`.
- El workflow [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml) corre `npm ci`, `npm test` y `npm run build` en cada push a `main`, copia `dist/index.html` a `dist/404.html` como fallback de SPA (las rutas como `/pasito/goals` recargan la app) y publica `frontend/dist` con `actions/deploy-pages`.
- En el repositorio, GitHub Pages está configurado con origen “GitHub Actions”.

Para publicar en otro hosting estático (Cloudflare Pages o Netlify): configurar el build con `npm install && npm run build` dentro de `frontend/`, publicar `frontend/dist`, agregar fallback de SPA a `index.html` y ajustar `base` en `vite.config.ts` si la URL final no queda bajo `/pasito/`.

## Referencias

- [`../Task.md`](../Task.md) — especificación completa (secciones 2–8 y 11 para la Etapa 1).
- [`AGENTS.md`](./AGENTS.md) — guía para agentes de frontend: stack, estructura, reglas de negocio, diseño y fases.
- [`../NOTAS.md`](../NOTAS.md) — dudas y decisiones abiertas.
