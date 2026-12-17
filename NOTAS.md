# NOTAS

Lugar para dudas y decisiones que no están definidas en `Task.md`. Regla 9 de trabajo: si algo no está claro, se anota acá en lugar de inventarlo dentro del código.

## Decisiones iniciales

- **Estructura separada:** el repositorio se organiza en `frontend/` (app Vite + React de la Etapa 1) y `backend/` (reservado para la Etapa 3). Las guías de cada área viven en `frontend/AGENTS.md` y `backend/AGENTS.md`; las generales en `AGENTS.md`.
- **Idioma de la documentación:** español, igual que la especificación y la interfaz del producto.

## Decisiones tomadas durante la Etapa 1

- **Conversión de “en X meses” a fecha límite:** se usa mes calendario con `date-fns` (`addMonths`), contando desde la fecha de inicio. “en X días” y “en X semanas” usan `addDays` y `addWeeks`. El día de inicio se toma como día 0.
- **Semana del comodín:** “por semana” sigue `weekStartsOn` de Ajustes (por defecto lunes). Cada meta calcula su propia racha con el mismo límite semanal `jokerPerWeek` de forma independiente de la racha general.
- **Mejor racha:** se deriva de los logs como el máximo histórico de la racha calculada; no existe un contador guardado aparte.
- **Día con actividad movida:** la ocurrencia movida no cuenta como planificada en su día original y sí cuenta en el día destino (`movedTo`). Al completar u omitir en el día destino se guarda un `ActivityLog` adicional con la fecha destino; el log `movida` original se conserva.
- **Hora local de fechas:** todas las fechas de calendario se guardan como `YYYY-MM-DD` y se construyen/interpretan como fecha local (`new Date(y, m - 1, d)`), sin horas ni zonas horarias.
- **Despliegue:** la app está publicada en GitHub Pages (<https://legnadevcu.github.io/pasito/>, repo `legnadevcu/pasito`). El workflow `.github/workflows/deploy.yml` corre tests y build en cada push a `main` y publica `frontend/dist`; la base de Vite es `/pasito/` y se copia `index.html` a `404.html` como fallback de SPA.
- **Plantillas (Etapa 2):** catálogo estático en `frontend/src/domain/templates.ts` con las tres metas de ejemplo de `Task.md` (Aprender React, Preparar un examen, Ordenar mi espacio). Cada plantilla sugiere relevancia, plazo relativo (se convierte con `parseDeadlineInput` desde la fecha de inicio) y actividades con frecuencia y duración. Al elegir una plantilla en “Nueva meta” se completan los campos del formulario y se muestran las actividades sugeridas con casillas para desmarcar las que no se quieran; las aceptadas se crean junto con la meta con `startDate`/`deadline` de la meta. El usuario puede editar el título, la relevancia, el plazo y las actividades después.

## Pendientes

- Alcance de las Etapas 3 y 4 según `Task.md` (backend/usuarios y agente de IA + escritorio).
