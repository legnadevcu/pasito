# AGENTS.md — Frontend (app Pasito)

Guía para agentes que trabajan en la app web/PWA de **Pasito** (Etapa 1). La especificación autoritativa es [`../Task.md`](../Task.md), secciones 2 a 8 y 11. Si algo aquí difiere de `Task.md`, manda `Task.md`.

## Contexto y alcance

- App web en español, usable desde el navegador como web normal y también instalable como PWA.
- **Etapa 1:** una sola persona, todos los datos guardados en el navegador. Sin servidor, sin cuentas, sin llamadas de red a un backend.
- Fuera de alcance en Etapa 1: cuentas, servidor, base de datos, sincronización, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio.
- No agregar funciones fuera de `Task.md`. Las dudas van a [`../NOTAS.md`](../NOTAS.md).

## Stack (Etapa 1)

| Necesidad | Elección |
| --- | --- |
| Base | Vite + React + TypeScript (estricto) |
| Estilos | Tailwind CSS con los colores y la tipografía de la sección 4 |
| Rutas | React Router |
| Estado | Zustand |
| Almacenamiento local | Dexie (IndexedDB) |
| Fechas | date-fns (con idioma `es`) |
| Validación | Zod |
| PWA | vite-plugin-pwa |
| Iconos | lucide-react |
| Tests | Vitest y React Testing Library |
| Despliegue | Hosting estático gratuito (GitHub Pages, Cloudflare Pages o Netlify) |

Notas del stack:
- El **calendario se construye a mano** con date-fns (vistas de día, semana y mes). No usar librerías de calendario pesadas.
- Las fuentes se instalan con **@fontsource** para cargar sin internet. No usar Google Fonts por enlace externo.
- La Etapa 1 incluye **exportar e importar copia de seguridad en JSON**.

## Estructura de carpetas

Crear en la Fase 0, dentro de `frontend/`:

- `src/domain/`: lógica pura de negocio (recurrencias, ocurrencias, estados, versión corta, rachas, progreso, conversión de plazos) con sus tests unitarios. Sin dependencias de React.
- `src/data/`: interfaz `DataRepository`, implementación `LocalRepository` con Dexie y esquemas/validación de datos.
- `src/features/`: módulos de pantallas y flujos (Hoy, Calendario, Metas, Detalle de meta, Formularios, Temporizador, Progreso, Ajustes).
- `src/components/`: componentes reutilizables de UI.
- `public/`: iconos y recursos estáticos de la PWA.

Toda la lógica de negocio va en `src/domain` como funciones puras y testeadas, separada de los componentes de React. El acceso a datos pasa siempre por `DataRepository`; la UI no usa Dexie directamente.

## Modelo de datos

Copiado de `Task.md` sección 5. Todos los `id` son UUID. Todas las fechas son `YYYY-MM-DD` en hora local.

```ts
type Relevance = 'alta' | 'media' | 'baja';

interface Goal {
  id: string;
  title: string;
  relevance: Relevance;
  startDate: string;
  deadline: string;
  status: 'activa' | 'lograda' | 'pausada' | 'archivada';
  createdAt: string;
}

type Recurrence =
  | { type: 'diaria' }
  | { type: 'dias_semana'; days: number[] }   // 0 = domingo ... 6 = sábado
  | { type: 'cada_n_dias'; every: number };

interface Activity {
  id: string;
  goalId: string;
  title: string;
  durationMin: number;
  recurrence: Recurrence;
  startDate: string;
  endDate: string;            // por defecto, la fecha límite de la meta
  timeOfDay?: string;         // 'HH:mm' opcional, para recordatorios
  createdAt: string;
}

interface SimpleTask {
  id: string;
  title: string;
  date: string;
  durationMin?: number;
  timeOfDay?: string;
  done: boolean;
}

type LogStatus = 'hecha' | 'hecha_corta' | 'movida' | 'omitida';

interface ActivityLog {
  id: string;
  activityId: string;
  date: string;               // día original de la ocurrencia
  status: LogStatus;
  actualMinutes?: number;
  movedTo?: string;           // fecha destino si status = 'movida'
}

interface Settings {
  jokerPerWeek: number;       // días comodín por semana (por defecto 1)
  weekStartsOn: 0 | 1;        // por defecto 1 (lunes)
  pomodoroWorkMin: number;    // por defecto 25
  pomodoroBreakMin: number;   // por defecto 5
  notificationsEnabled: boolean;
}
```

Regla clave: las **ocurrencias no se guardan**, se calculan desde la recurrencia. Solo se guardan `ActivityLog` cuando el usuario marca, mueve u omite algo.

### Interfaz de repositorio

Toda la app usa `DataRepository` con operaciones para metas, actividades, tareas, registros y ajustes: crear, leer, actualizar, borrar, listar por rango de fechas, exportar e importar. En la Etapa 1 solo existe `LocalRepository` (Dexie). En la Etapa 3 se añade `RemoteRepository` para el backend. El intercambio es transparente para las pantallas.

La exportación e importación JSON (Fase 7) debe validar con Zod; importar debe recuperar exactamente los mismos datos.

## Reglas de negocio (sección 6 de `Task.md`)

Implementar como funciones puras y con tests en `src/domain`.

### Ocurrencias

Una actividad ocurre en un día si el día está entre `startDate` y `endDate` y cumple su recurrencia (`diaria`, `dias_semana`, `cada_n_dias`). Además, aparece en un día si algún `ActivityLog` la movió a ese día (`status: 'movida'`, `movedTo`).

### Estado de una ocurrencia

- **Hecha:** hay log `hecha`.
- **Hecha en versión corta:** hay log `hecha_corta`.
- **Movida:** el log del día original es `movida` y la ocurrencia aparece en `movedTo`.
- **Omitida:** el usuario decidió no hacerla ese día.
- **Pendiente:** no hay log y la fecha es hoy o anterior. **No se castiga ni se pone en rojo**: aparece en la sección “Pendientes” de la pantalla Hoy.

### Día no cumplido

Una actividad pendiente de un día anterior queda visible en “Pendientes” con tres opciones: **hacerla ahora en versión corta**, **moverla a otro día** (eligiendo fecha) u **omitirla**.

### Versión corta (mini-reto)

- Se ofrece cuando la actividad dura **15 minutos o más**.
- Duración propuesta: **la mitad** de la duración, redondeada a múltiplos de 5, con mínimo de 5 minutos. El usuario puede ajustarla antes de empezar.
- Al aceptar, arranca el temporizador con esa duración y, al terminar, el log queda como `hecha_corta` con `actualMinutes`.
- Cuenta para la racha igual que una actividad completa.

### Rachas

- Un día **cuenta** si tenía actividades planificadas y se completó al menos una (`hecha` o `hecha_corta`).
- Un día **sin actividades planificadas** no suma ni rompe la racha.
- **Día comodín:** `jokerPerWeek` por semana. Si un día con actividades planificadas termina sin ninguna completada y queda comodín disponible esa semana, se usa automáticamente y la racha no se rompe.
- Si no hay comodín, la racha vuelve a 0 al día siguiente.
- Se calculan **dos rachas**: la general (todas las metas) y la de cada meta (solo sus actividades). También la **mejor racha**.
- La racha se calcula a partir de los logs, no se guarda como un número aparte.
- Tests obligatorios: comodín, día sin actividades, cambio de semana, actividades movidas y cambio de mes o de año.

### Progreso de una meta

Porcentaje = ocurrencias completadas (`hecha` o `hecha_corta`) dividido por el total de ocurrencias planificadas desde `startDate` hasta `deadline`. Mostrar también los días que faltan para el plazo.

### Temporizador

- Sirve para **cualquier actividad o tarea**, no solo de estudio.
- Modos: **bloque único** (duración de la actividad o de la versión corta) y **Pomodoro** (trabajo y descanso con valores de Ajustes, para actividades largas).
- Calcular el tiempo restante con la **hora de inicio y la hora actual** (no restando de a un segundo con `setInterval`), para que siga correcto aunque la pestaña quede en segundo plano.
- Al terminar: sonido corto, notificación si hay permiso y la pregunta “¿Terminaste?” para marcar la actividad.
- Se puede pausar, reanudar y cancelar.

### Recordatorios

- Si la actividad o tarea tiene `timeOfDay`, se programa una notificación local con la Notification API.
- Sin servidor no hay notificaciones push: los avisos funcionan cuando la app está abierta o instalada y activa. Mostrar un aviso claro de esta limitación en Ajustes.

## Pantallas y navegación (sección 7 de `Task.md`)

1. **Hoy** (principal): saludo, racha general, lista de actividades y tareas de hoy, sección “Pendientes”, botón de temporizador en cada tarjeta y botón “Versión corta”.
2. **Calendario:** vista de día, semana y mes. En el mes, puntos por día con el color de la relevancia de la meta. Al tocar un día se abre su detalle. Permite añadir tareas secundarias.
3. **Metas:** lista con progreso, relevancia, plazo y racha de cada meta. Botón para crear meta.
4. **Detalle de meta:** progreso, actividades de la meta, racha propia y botón para añadir actividad.
5. **Formulario de meta y de actividad:** campos de la sección 5. El plazo se puede escribir como “X días / semanas / meses” o elegir una fecha.
6. **Temporizador:** pantalla limpia con la tarea, el reloj grande y los botones de pausar y terminar.
7. **Progreso:** rachas (general, mejor racha, por meta) y calendario con los días cumplidos.
8. **Ajustes:** comodín por semana, inicio de semana, Pomodoro, notificaciones, exportar e importar copia de seguridad en JSON, borrar todos los datos (con confirmación).

Navegación: barra inferior en móvil (**Hoy, Calendario, Metas, Progreso, Ajustes**) y barra lateral en pantallas grandes.

## Diseño visual (sección 4 de `Task.md`)

Sensación: tranquila, amable y sin presión. Pocos elementos por pantalla, mucho espacio en blanco, esquinas redondeadas y mensajes de ánimo cortos. Nada de rojo agresivo para lo no cumplido. Mobile-first. El modo oscuro **no** va en la Etapa 1 (dejar colores como variables de Tailwind para el futuro).

### Colores

| Uso | Color | Código |
| --- | --- | --- |
| Fondo | Crema suave | `#FAF7F2` |
| Superficie (tarjetas) | Blanco | `#FFFFFF` |
| Primario (botones, activos) | Verde salvia | `#4F9D8F` |
| Primario oscuro (hover, textos sobre claro) | Verde profundo | `#2F7468` |
| Primario claro (fondos suaves) | Verde menta | `#DCEFEA` |
| Acento (rachas, celebraciones) | Durazno | `#F4A97F` |
| Texto principal | Azul grisáceo oscuro | `#2B2D42` |
| Texto secundario | Gris | `#6B7280` |
| Bordes | Gris cálido | `#E8E2D9` |
| Éxito | Verde | `#6BBF8E` |
| Aviso / pendiente | Amarillo suave | `#F2C14E` |
| Error | Rosa coral suave | `#E07A7A` |

Colores por relevancia de la meta: **alta** `#E07A7A`, **media** `#F2C14E`, **baja** `#7FB2D9`. Verificar contraste mínimo AA del texto sobre cada fondo.

### Tipografía

- Pila: `-apple-system, BlinkMacSystemFont, Inter, Segoe UI, Roboto, sans-serif`. En Apple se usa la fuente del sistema; en el resto, **Inter** (400, 600 y 700) con `@fontsource/inter`. No incluir archivos de San Francisco.
- Títulos de pantalla: 700, 28–34 px. Subtítulos: 600, 17 px. Texto: 400, 17 px. Texto secundario: 15 px.
- Números del temporizador: 600, 56–72 px, con `font-variant-numeric: tabular-nums`.

### Componentes

- `rounded-2xl` en tarjetas y `rounded-full` en botones principales.
- Sombras muy suaves. Transiciones de 150 a 200 ms.
- La racha se muestra con un icono de llama en el color de acento.
- Respetar `prefers-reduced-motion` (sin animaciones fuertes si el usuario lo pide).
- Estados vacíos amables (por ejemplo: “Aún no tienes metas. Crea la primera”).
- Accesibilidad: etiquetas en botones, contraste, navegación con teclado y objetivos táctiles de al menos 44 px.

## Fases (sección 8 de `Task.md`)

Seguir el orden estricto. Cada fase termina con la app funcionando, tests pasando y un commit con mensaje claro.

| Fase | Contenido | Lista cuando |
| --- | --- | --- |
| 0 | Base: Vite + React + TS estricto, Tailwind, Router, Zustand, date-fns (es), Zod, Vitest + RTL, carpetas `src/domain`, `src/data`, `src/features`, `src/components`, `README.md`, `NOTAS.md`. App llamada Pasito en título, README y manifest. | `npm run dev`, `npm run build` y `npm test` funcionan. |
| 1 | Dominio y datos: tipos, `DataRepository` + `LocalRepository` (Dexie), ocurrencias con movidas, estados, versión corta, progreso, rachas con comodín, tests unitarios. | Tests de dominio pasan y cubren los casos de la sección 6. |
| 2 | Metas y actividades: lista, formulario crear/editar/archivar, detalle con actividades, formulario de actividad, conversión de “en X días/semanas/meses” a fecha. | Se crea una meta con actividades y persiste al recargar. |
| 3 | Pantalla Hoy: ocurrencias de hoy y tareas, marcar hecha/omitir/mover, “Pendientes” con sus tres opciones, “Versión corta” con duración propuesta. | Flujo diario de una meta de principio a fin. |
| 4 | Calendario: vistas día/semana/mes, detalle de día, crear tareas secundarias, colores por relevancia. | Actividades aparecen en fechas correctas y se añaden tareas sueltas. |
| 5 | Temporizador: bloque único y Pomodoro, cálculo por hora de inicio, pausa/reanudación, sonido/notificación/“¿Terminaste?”, integración con tarjetas y versión corta. | Tiempo correcto aunque se cambie de pestaña; al terminar registra el log. |
| 6 | Progreso y rachas: racha general, mejor racha, por meta, barras de progreso y días restantes, mensajes de ánimo y animación suave al subir la racha. | Rachas coinciden con tests de dominio y se ven en Hoy, Metas y Progreso. |
| 7 | Recordatorios, ajustes y copia de seguridad: notificaciones locales, Ajustes, exportar/importar JSON con Zod, borrar todo con confirmación. | Exportar, borrar todo e importar recupera exactamente lo mismo. |
| 8 | PWA, pulido y despliegue: vite-plugin-pwa (manifest, iconos, service worker) sin quitar uso web normal; rutas sin 404 al recargar; accesibilidad, contraste y uso en teléfono; estados vacíos amables; desplegar en hosting estático gratuito y documentarlo. | Usable desde la web e instalable; rutas funcionan al recargar; publicada. |

## Convenciones de implementación

- TypeScript estricto activado; evitar `any` sin justificación.
- Tests con Vitest + React Testing Library. La lógica de dominio (recurrencias, rachas, versión corta, mover actividades, progreso, plazos) debe tener tests unitarios.
- Fechas: siempre `YYYY-MM-DD` en hora local con date-fns y locale `es`. No guardar horas ni zonas horarias para fechas de calendario.
- IDs: UUID (`crypto.randomUUID()`).
- Validación de formularios e importación con Zod.
- Textos visibles en español; código e identificadores en inglés.
- PWA: instalable y también usable como web normal; asegurar que las rutas no den 404 al recargar (fallback de SPA).
- Despliegue: hosting estático gratuito (GitHub Pages, Cloudflare Pages o Netlify); documentar en `README.md`.

## Comandos (desde `frontend/`)

```bash
npm install
npm run dev
npm run build
npm test
```

## Referencias

- [`../Task.md`](../Task.md) — especificación completa (secciones 2–8 y 11 para Etapa 1).
- [`README.md`](./README.md) — README de la app.
- [`../NOTAS.md`](../NOTAS.md) — dudas y decisiones abiertas.
