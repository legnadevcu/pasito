# Pasito — app de metas, calendario y rachas

Pasito es una app web que se usa desde el navegador como una web normal y que además se puede instalar como app (PWA). Sirve para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. La interfaz está en español.

La **Etapa 1** ya está implementada: funciona para una sola persona con todos los datos guardados en el navegador, sin servidor ni cuentas.

## Qué hace (Etapa 1)

- Registras una meta con relevancia y plazo; defines actividades con frecuencia y duración, y la app las coloca en el calendario.
- Cada día marcas lo que hiciste; lo pendiente aparece en “Pendientes” sin castigarte.
- Versión corta (mini-reto) de las actividades de 15 minutos o más cuando no hay ganas o energía.
- Temporizador para cualquier actividad o tarea, en bloque único o Pomodoro.
- Tareas secundarias sueltas y recordatorios locales.
- Rachas general y por meta, con días comodín.
- Todo se guarda en el navegador (IndexedDB con Dexie) y se puede exportar e importar una copia de seguridad en JSON.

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

El build de `frontend/` es estático (`dist/`). Se puede publicar en GitHub Pages, Cloudflare Pages o Netlify:

1. Configurar el proyecto de hosting para ejecutar `npm install && npm run build` dentro de `frontend/`.
2. Publicar la carpeta `frontend/dist` como salida.
3. Asegurar el fallback de SPA a `index.html` para que rutas como `/goals` o `/calendar` no den 404 al recargar (el service worker ya usa `navigateFallback: 'index.html'`; en el hosting configurar la redirección al `index.html`).
4. Si se publica en un subdirectorio (por ejemplo `usuario.github.io/pasito/`), ajustar la base de Vite en `vite.config.ts`.

La publicación real todavía no se realizó porque requiere credenciales de la cuenta de hosting.

## Referencias

- [`../Task.md`](../Task.md) — especificación completa (secciones 2–8 y 11 para la Etapa 1).
- [`AGENTS.md`](./AGENTS.md) — guía para agentes de frontend: stack, estructura, reglas de negocio, diseño y fases.
- [`../NOTAS.md`](../NOTAS.md) — dudas y decisiones abiertas.
