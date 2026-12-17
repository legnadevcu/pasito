# Pasito — Etapa 1

Objetivo: implementar la Etapa 1 de Pasito (app web/PWA de metas, calendario y rachas) según `Task.md`.
Rama: `feat/etapa1-pasito`. Estrategia de entrega: `single-pr` local (sin push ni PR sin pedido). Runner: Vitest + React Testing Library.

## Specs

- **S1** — La app se llama **Pasito** y se usa en el título de la página, el README y el manifest. La interfaz visible va en español; diseño mobile-first; accesibilidad básica: botones con etiquetas, contraste, teclado, objetivos táctiles de al menos 44 px.
- **S2** — Stack Etapa 1: **Vite + React + TypeScript** (`strict: true`), **Tailwind CSS**, **React Router**, **Zustand**, **Dexie** (IndexedDB), **date-fns** con idioma `es`, **Zod**, **vite-plugin-pwa**, **lucide-react**, **Vitest** y **React Testing Library**. Fuentes con **@fontsource/inter**, sin Google Fonts. Calendario hecho a mano con date-fns (día, semana y mes).
- **S3** — Estructura: `src/domain` (lógica pura), `src/data` (repositorio), `src/features`, `src/components`. Toda la lógica de negocio en funciones puras y con tests, separada de React. Acceso a datos detrás de la interfaz `DataRepository`; en Etapa 1 solo `LocalRepository` (Dexie).
- **S4** — Modelo de datos de la sección 5 de `Task.md`: `Goal`, `Activity`, `SimpleTask`, `ActivityLog`, `Settings`, `Relevance`, `Recurrence`, `LogStatus`. Todos los `id` son UUID; todas las fechas son `YYYY-MM-DD` en hora local. Las ocurrencias no se guardan; solo se guardan `ActivityLog` cuando el usuario marca, mueve u omite algo.
- **S5** — Ocurrencias: la actividad ocurre si el día está entre `startDate` y `endDate` y cumple la recurrencia (`diaria`, `dias_semana` con 0=domingo…6=sábado, `cada_n_dias` con `every`); además aparece si un `ActivityLog` la movió a ese día (`status: 'movida'`, `movedTo`).
- **S6** — Estados de ocurrencia: “Hecha” (`hecha`), “Hecha en versión corta” (`hecha_corta`), “Movida” (`movida`), “Omitida” (`omitida`), “Pendiente” (sin log y fecha hoy o anterior; no se castiga ni se pone en rojo; aparece en la sección “Pendientes” de la pantalla Hoy).
- **S7** — Pendientes: una actividad pendiente de un día anterior muestra tres opciones: hacerla ahora en versión corta, moverla a otro día (eligiendo fecha) u omitirla.
- **S8** — Versión corta: se ofrece cuando la actividad dura 15 minutos o más. Duración propuesta: la mitad, redondeada a múltiplos de 5, con mínimo de 5 minutos; el usuario puede ajustarla antes de empezar. Al terminar, log `hecha_corta` con `actualMinutes`. Cuenta igual que una completa para la racha.
- **S9** — Rachas: un día cuenta si tenía actividades planificadas y se completó al menos una (`hecha` o `hecha_corta`). Un día sin actividades planificadas no suma ni rompe. Día comodín: `jokerPerWeek` por semana; si un día con actividades planificadas termina sin ninguna completada y queda comodín disponible esa semana, se usa automáticamente y la racha no se rompe; si no hay comodín, vuelve a 0 al día siguiente. Se calculan la racha general, la de cada meta y la mejor racha; se calcula desde los logs, no se guarda como número aparte. Tests obligatorios: comodín, día sin actividades, cambio de semana, actividades movidas y cambio de mes o de año.
- **S10** — Progreso de meta: porcentaje = ocurrencias completadas (`hecha` o `hecha_corta`) dividido por el total de ocurrencias planificadas desde `startDate` hasta `deadline`. Mostrar días restantes.
- **S11** — Temporizador: sirve para cualquier actividad o tarea. Modos bloque único y Pomodoro (`pomodoroWorkMin`, `pomodoroBreakMin`). Tiempo restante calculado con hora de inicio y hora actual (no restando de a un segundo). Al terminar: sonido corto, notificación si hay permiso, pregunta “¿Terminaste?”. Se puede pausar, reanudar y cancelar.
- **S12** — Recordatorios: si la actividad o tarea tiene `timeOfDay`, se programa notificación local con Notification API. Sin servidor no hay push: avisos con la app abierta o instalada y activa; mostrar aviso claro de esta limitación en Ajustes.
- **S13** — Pantallas: 1 Hoy, 2 Calendario (día/semana/mes; puntos por relevancia; detalle de día; añadir tareas secundarias), 3 Metas, 4 Detalle de meta, 5 Formulario de meta y actividad (plazo “X días / semanas / meses” o fecha), 6 Temporizador, 7 Progreso, 8 Ajustes. Navegación inferior en móvil (Hoy, Calendario, Metas, Progreso, Ajustes) y barra lateral en pantallas grandes.
- **S14** — Hoy: saludo, racha general, actividades y tareas de hoy, sección “Pendientes”, botón de temporizador en cada tarjeta y botón “Versión corta”. Permite marcar hecha, omitir y mover a otro día.
- **S15** — Calendario: vistas de día, semana y mes construidas a mano con date-fns; en el mes puntos por día con el color de relevancia de la meta; al tocar un día se abre su detalle; permite añadir tareas secundarias.
- **S16** — Metas y actividades: lista de metas con progreso, relevancia, plazo y racha; crear, editar y archivar metas; detalle con actividades, racha propia y añadir actividad (frecuencia y duración).
- **S17** — Formularios: campos de la sección 5; plazo escrito como “X días / semanas / meses” convertido a fecha límite o fecha elegida.
- **S18** — Temporizador (pantalla): pantalla limpia con la tarea, reloj grande (56–72 px, peso 600, `tabular-nums`) y botones de pausar y terminar. Integrado con la versión corta y con cada tarjeta.
- **S19** — Progreso: racha general, mejor racha, racha por meta, barras de progreso de cada meta, días restantes, mensajes de ánimo cortos y animación suave al subir la racha.
- **S20** — Ajustes: comodín por semana, inicio de semana, Pomodoro, notificaciones, exportar e importar copia de seguridad JSON (validación Zod), borrar todos los datos con confirmación. Exportar, borrar todo e importar recupera exactamente lo mismo.
- **S21** — Diseño visual: colores de la sección 4 (fondo `#FAF7F2`, superficie `#FFFFFF`, primario `#4F9D8F`, primario oscuro `#2F7468`, primario claro `#DCEFEA`, acento `#F4A97F`, texto `#2B2D42`, secundario `#6B7280`, bordes `#E8E2D9`, éxito `#6BBF8E`, aviso `#F2C14E`, error `#E07A7A`; relevancia alta `#E07A7A`, media `#F2C14E`, baja `#7FB2D9`). Tipografía pila `-apple-system, BlinkMacSystemFont, Inter, Segoe UI, Roboto, sans-serif`; títulos 700 28–34 px, subtítulos 600 17 px, texto 400 17 px, secundario 15 px. Tarjetas `rounded-2xl`, botones principales `rounded-full`, sombras suaves, transiciones 150–200 ms, llama de racha en color acento, respetar `prefers-reduced-motion`. Modo oscuro fuera de alcance.
- **S22** — PWA (Fase 8): vite-plugin-pwa con manifest, iconos y service worker; instalable sin quitar el uso como web normal; rutas sin 404 al recargar. Estados vacíos amables, por ejemplo: “Aún no tienes metas. Crea la primera”. Despliegue en hosting estático gratuito documentado en README (la publicación real queda pendiente de credenciales del usuario).
- **S23** — Fuera de alcance de la Etapa 1: cuentas de usuario, servidor, base de datos, sincronización entre dispositivos, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio. No agregar funciones fuera de `Task.md`; dudas en `NOTAS.md`.
- **S24** — Fases en orden (sección 8 de `Task.md`): cada fase termina con la app compilando, tests pasando y commit con mensaje claro. `npm run dev`, `npm run build` y `npm test` deben funcionar en `frontend/`.

## Tasks

- **T1** — Fase 0: base del proyecto Vite + React + TS + Tailwind + Router + Zustand + date-fns + Zod + Vitest/RTL + PWA config + estructura de carpetas + README/NOTAS. Route: inline. Status: done.
- **T2** — Fase 1: dominio y datos (tipos, DataRepository, LocalRepository Dexie, recurrencias/ocurrencias, estados, versión corta, progreso, rachas con comodín) y tests unitarios. Route: inline. Status: done.
- **T3** — Fase 2: metas y actividades (lista, formularios, detalle, conversión de plazo). Route: inline. Status: done.
- **T4** — Fase 3: pantalla Hoy y flujo diario (hecha, omitir, mover, Pendientes, versión corta). Route: inline. Status: done.
- **T5** — Fase 4: Calendario (día/semana/mes, detalle, tareas secundarias, colores por relevancia). Route: inline. Status: done.
- **T6** — Fase 5: Temporizador (bloque único y Pomodoro, pausa/reanudación, fin con sonido/notificación/“¿Terminaste?”, integración). Route: inline. Status: done.
- **T7** — Fase 6: Progreso y rachas (pantalla, barras, días restantes, mensajes de ánimo). Route: inline. Status: done.
- **T8** — Fase 7: Recordatorios, Ajustes, exportar/importar JSON con Zod, borrar todo con confirmación. Route: inline. Status: done.
- **T9** — Fase 8: PWA, accesibilidad/contraste, estados vacíos, build y documentación de despliegue. Route: inline. Status: done (publicación real pendiente de credenciales de hosting).

## Log

- **L1** (2026-12-17, solicitud original): “Quiero desarrollar esta apk aqui en esta carpeat en un md esta todo quieor que le hagas un adgent md a cada cosa tanto al fronted coo el backend el readme de l app y el rpeo y too eso”
- **L2** (2026-12-17): “si necesits algun periso te lo doy / cualquier permiso de algo azlo”
- **L3** (2026-12-17): Implementadas Fases 0–8 en `frontend/` (app React + Vite + TS estricto, Tailwind, Router, Zustand, Dexie, date-fns es, Zod, vite-plugin-pwa, Vitest + RTL). Evidencia: `npx tsc --noEmit` OK; `npm test` 7 archivos / 30 tests OK; `npm run build` OK (PWA service worker + manifest generados); `npm run preview` responde 200 en `/`, `/goals`, `/manifest.webmanifest` e icono. Pendiente único: publicar en hosting estático (requiere credenciales del usuario).
- **L4** (2026-12-17): Decisiones registradas en `NOTAS.md`: mes calendario para “en X meses”; comodín por semana según `weekStartsOn`; mejor racha derivada de logs; ocurrencia movida cuenta en día destino.
