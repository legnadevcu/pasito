# Pasito — app de metas, calendario y rachas

Pasito es una app web que se usa desde el navegador como una web normal y que además se puede instalar como app (PWA). Sirve para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. La interfaz está en español.

> **Estado:** pendiente de implementación. La Fase 0 (base del proyecto en `frontend/`) todavía no se ejecutó. La especificación completa está en [`../Task.md`](../Task.md).

## Qué hace (Etapa 1)

- Registrás una meta con relevancia y plazo; definís actividades con frecuencia y duración, y la app las coloca en el calendario.
- Cada día marcás lo que hiciste; lo pendiente aparece en “Pendientes” sin castigarte.
- Versión corta (mini-reto) de las actividades de 15 minutos o más cuando no hay ganas o energía.
- Temporizador para cualquier actividad o tarea, en bloque único o Pomodoro.
- Tareas secundarias sueltas y recordatorios locales.
- Rachas general y por meta, con días comodín.
- Todo se guarda en el navegador (IndexedDB con Dexie) y se puede exportar e importar una copia de seguridad en JSON.

En la Etapa 1 no hay servidor ni cuentas.

## Instalación y comandos

Desde `frontend/` (cuando el proyecto esté generado):

```bash
npm install
npm run dev     # desarrollo
npm run build   # compilación de producción
npm test        # tests (Vitest + React Testing Library)
```

Requisitos: Node.js LTS y npm.

## Uso como PWA

En la Fase 8 se configura `vite-plugin-pwa` para que la app sea instalable (manifest, iconos y service worker) sin perder su uso como web normal en el navegador. Las rutas deben funcionar al recargar la página.

## Datos y copia de seguridad

- Los datos viven solo en el navegador; no se envían a ningún servidor.
- Desde Ajustes se puede exportar e importar una copia de seguridad en JSON y borrar todos los datos (con confirmación).
- Los recordatorios usan notificaciones locales (Notification API) cuando la actividad o tarea tiene hora. Sin servidor no hay notificaciones push: los avisos funcionan con la app abierta o instalada y activa. La app muestra un aviso claro de esta limitación en Ajustes.

## Referencias

- [`../Task.md`](../Task.md) — especificación completa (secciones 2–8 y 11 para la Etapa 1).
- [`AGENTS.md`](./AGENTS.md) — guía para agentes de frontend: stack, estructura, reglas de negocio, diseño y fases.
- [`../NOTAS.md`](../NOTAS.md) — dudas y decisiones abiertas.
