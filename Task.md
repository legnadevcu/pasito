# Plan de desarrollo: Pasito, app de metas, calendario y rachas

*Documento para entregar a opencode. Describe qué construir, con qué tecnologías, cómo se ve y en qué orden. La Etapa 1 es la que se desarrolla ahora; las demás quedan como guía.*

## 1. Resumen del producto

Pasito es una app web que se usa desde el navegador como una web normal y que además se puede instalar como app (PWA), y sirve para **registrar metas, repartirlas en un calendario y hacerles seguimiento**, con rachas que motivan. La interfaz es **en español**.

Idea central: la persona registra una meta (con su relevancia y su plazo), define qué actividades hará para lograrla (frecuencia y duración) y la app las coloca en el calendario. Cada día marca lo que hizo. Tiene temporizador para cualquier actividad, versión corta de las actividades cuando no hay ganas o energía, tareas secundarias sueltas y recordatorios.

**Alcance por etapas:**

- **Etapa 1 (ahora):** una sola persona, todos los datos guardados en el navegador. Sin servidor, sin cuentas.
- **Etapa 2:** plantillas de metas para ayudar a armar actividades.
- **Etapa 3:** registro de usuarios, backend y base de datos.
- **Etapa 4:** agente de IA gratuito y versión de escritorio.

## 2. Reglas de trabajo para opencode

1. Trabajar **fase por fase**, en el orden de la sección 8. No empezar una fase sin terminar la anterior.
2. Al terminar cada fase: la app compila, los tests pasan y se hace un commit con un mensaje claro.
3. Usar **TypeScript estricto** (`strict: true`). Nada de `any` sin justificación.
4. Toda la lógica de negocio (recurrencias, rachas, versión corta, mover actividades) va en funciones **puras y con tests**, separada de los componentes de React.
5. El acceso a los datos va detrás de una **interfaz de repositorio** (sección 5), para poder cambiar el almacenamiento local por un backend en la Etapa 3 sin reescribir la app.
6. Todo el texto visible va en español. Las fechas se guardan como `YYYY-MM-DD` (sin horas ni zonas horarias) y se calculan siempre en hora local.
7. Accesibilidad básica: botones con etiquetas, contraste suficiente, navegación con teclado y objetivos táctiles de al menos 44 px.
8. Diseño **mobile-first**: debe verse bien en un teléfono y también en una computadora.
9. No añadir funciones que no estén en este documento. Si algo no está claro, dejar una nota en `NOTAS.md` en lugar de inventar.
10. Mantener un `README.md` con cómo instalar, ejecutar, probar y desplegar.

## 3. Tecnologías (Etapa 1)

| Necesidad | Elección |
| --- | --- |
| Base | **Vite + React + TypeScript** |
| Estilos | **Tailwind CSS** con los colores y la tipografía de la sección 4 |
| Rutas | **React Router** |
| Estado | **Zustand** |
| Almacenamiento local | **Dexie** (IndexedDB) |
| Fechas | **date-fns** (con el idioma `es`) |
| Validación | **Zod** |
| PWA (instalable, y también usable como web normal) | **vite-plugin-pwa** |
| Iconos | **lucide-react** |
| Tests | **Vitest** y **React Testing Library** |
| Despliegue | Hosting estático gratuito (GitHub Pages, Cloudflare Pages o Netlify) |

Notas:

- El **calendario se construye a mano** con date-fns (vista de día, semana y mes). No usar librerías de calendario pesadas.
- Las fuentes se instalan con **@fontsource** para que carguen sin internet. No usar Google Fonts por enlace externo.
- Como los datos viven solo en el navegador, la Etapa 1 debe incluir **exportar e importar una copia de seguridad en JSON**.

## 4. Diseño visual

**Sensación general:** tranquila, amable y sin presión. Pocos elementos por pantalla, mucho espacio en blanco, esquinas redondeadas y mensajes de ánimo cortos. Nada de rojo agresivo para lo no cumplido.

### Colores

| Uso | Color | Código |
| --- | --- | --- |
| Fondo | Crema suave | `#FAF7F2` |
| Superficie (tarjetas) | Blanco | `#FFFFFF` |
| Primario (botones, elementos activos) | Verde salvia | `#4F9D8F` |
| Primario oscuro (hover, textos sobre claro) | Verde profundo | `#2F7468` |
| Primario claro (fondos suaves) | Verde menta | `#DCEFEA` |
| Acento (rachas, celebraciones) | Durazno | `#F4A97F` |
| Texto principal | Azul grisáceo oscuro | `#2B2D42` |
| Texto secundario | Gris | `#6B7280` |
| Bordes | Gris cálido | `#E8E2D9` |
| Éxito | Verde | `#6BBF8E` |
| Aviso / pendiente | Amarillo suave | `#F2C14E` |
| Error | Rosa coral suave | `#E07A7A` |

Colores por relevancia de la meta: **alta** `#E07A7A`, **media** `#F2C14E`, **baja** `#7FB2D9`.

Comprobar que el texto sobre cada fondo cumpla contraste mínimo AA. Dejar los colores como variables de Tailwind para poder añadir modo oscuro más adelante (el modo oscuro **no** va en la Etapa 1).

### Tipografía

- Fuente única: **Estilo iPhone (San Francisco en dispositivos Apple)** con esta pila de fuentes: -apple-system, BlinkMacSystemFont, Inter, Segoe UI, Roboto, sans-serif. En iPhone, iPad y Mac se usa la fuente del sistema; en el resto, Inter (pesos 400, 600 y 700), la más parecida, instalada con `@fontsource/inter` (no se incluyen archivos de San Francisco: su licencia solo permite usarlos en plataformas de Apple).
- Títulos de pantalla: 700, 28 a 34 px. Subtítulos: 600, 17 px. Texto: 400, 17 px. Texto secundario: 15 px.
- Los números del temporizador: peso 600, muy grandes (56 a 72 px) y con `font-variant-numeric: tabular-nums` para que no “bailen”.

### Componentes

- Esquinas: `rounded-2xl` en tarjetas y `rounded-full` en botones principales.
- Sombras muy suaves. Transiciones cortas (150 a 200 ms).
- La racha se muestra con un icono de llama en el color de acento.
- Respetar `prefers-reduced-motion`: sin animaciones fuertes si el usuario lo pide.

## 5. Modelo de datos

Pensado para pasar luego a una base de datos sin cambios grandes. Todos los `id` son UUID. Todas las fechas son `YYYY-MM-DD`.

```ts
type Relevance = 'alta' | 'media' | 'baja';

interface Goal {
  id: string;
  title: string;
  relevance: Relevance;
  startDate: string;
  deadline: string;          // fecha límite (el usuario puede escribir "en 3 meses" y se convierte a fecha)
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

interface SimpleTask {         // tareas secundarias sueltas
  id: string;
  title: string;
  date: string;
  durationMin?: number;
  timeOfDay?: string;
  done: boolean;
}

type LogStatus = 'hecha' | 'hecha_corta' | 'movida' | 'omitida';

interface ActivityLog {        // solo se guarda lo que el usuario hizo o decidió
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

**Importante:** las ocurrencias de las actividades **no se guardan**: se calculan a partir de la regla de recurrencia. Solo se guardan los `ActivityLog` cuando el usuario marca algo, lo mueve o lo omite.

### Interfaz de repositorio

Toda la app usa una interfaz `DataRepository` con métodos para metas, actividades, tareas, registros y ajustes (crear, leer, actualizar, borrar, listar por rango de fechas, exportar e importar). En la Etapa 1 solo existe `LocalRepository` (Dexie). En la Etapa 3 se añade `RemoteRepository` que habla con el backend.

## 6. Reglas de negocio

### Ocurrencias

Una actividad ocurre en un día si el día está entre `startDate` y `endDate` y cumple su recurrencia. Además, aparece en un día si algún `ActivityLog` la movió a ese día.

### Estado de una ocurrencia

- **Hecha:** hay log `hecha`.
- **Hecha en versión corta:** hay log `hecha_corta`.
- **Movida:** el log del día original es `movida` y la ocurrencia aparece en `movedTo`.
- **Omitida:** el usuario decidió no hacerla ese día.
- **Pendiente:** no hay log y la fecha es hoy o anterior. **No se castiga ni se pone en rojo**: aparece en la sección “Pendientes” de la pantalla Hoy.

### Día no cumplido

Una actividad pendiente de un día anterior queda visible en “Pendientes”. Para cada una, la app ofrece tres opciones: **hacerla ahora en versión corta**, **moverla a otro día** (elige la fecha) u **omitirla**.

### Versión corta (mini-reto)

- Se ofrece cuando la actividad dura 15 minutos o más.
- Duración propuesta: **la mitad** de la duración, redondeada a múltiplos de 5, con mínimo de 5 minutos. El usuario puede ajustarla antes de empezar.
- Al aceptar, arranca el temporizador con esa duración y, al terminar, el log queda como `hecha_corta` con `actualMinutes`.
- Cuenta para la racha igual que una actividad completa.

### Rachas

- Un día **cuenta** si tenía actividades planificadas y se completó al menos una (`hecha` o `hecha_corta`).
- Un día **sin actividades planificadas** no suma ni rompe la racha.
- **Día comodín:** `jokerPerWeek` por semana. Si un día con actividades planificadas termina sin ninguna completada y queda comodín disponible esa semana, se usa automáticamente y la racha no se rompe.
- Si no hay comodín, la racha vuelve a 0 al día siguiente.
- Se calculan **dos rachas**: la general (todas las metas) y la de cada meta (solo sus actividades). También se guarda la **mejor racha**.
- La racha se calcula a partir de los logs, no se guarda como un número aparte.
- La lógica de rachas debe tener tests que cubran: comodín, día sin actividades, cambio de semana, actividades movidas y cambio de mes o de año.

### Progreso de una meta

Porcentaje = ocurrencias completadas (`hecha` o `hecha_corta`) dividido por el total de ocurrencias planificadas desde `startDate` hasta `deadline`. Mostrar también los días que faltan para el plazo.

### Temporizador

- Sirve para **cualquier actividad o tarea**, no solo de estudio.
- Modos: **bloque único** (duración de la actividad o de la versión corta) y **Pomodoro** (trabajo y descanso con los valores de ajustes, para actividades largas).
- Debe calcular el tiempo restante con la **hora de inicio y la hora actual** (no restando de a un segundo con `setInterval`), para que siga correcto aunque la pestaña quede en segundo plano.
- Al terminar: sonido corto, notificación si hay permiso, y la pregunta “¿Terminaste?” para marcar la actividad.
- Se puede pausar, reanudar y cancelar.

### Recordatorios

- Si la actividad o tarea tiene `timeOfDay`, se programa una notificación local con la Notification API.
- Limitación a documentar en la app: sin servidor no hay notificaciones push, así que los avisos funcionan cuando la app está abierta o instalada y activa. Mostrar un aviso claro de esto en Ajustes.

## 7. Pantallas

1. **Hoy** (pantalla principal): saludo, racha general, lista de actividades y tareas de hoy, sección “Pendientes”, botón de temporizador en cada tarjeta y botón “Versión corta”.
2. **Calendario:** vista de día, semana y mes. En el mes se ven puntos por día con el color de la relevancia de la meta. Al tocar un día se abre su detalle. Permite añadir tareas secundarias.
3. **Metas:** lista con progreso, relevancia, plazo y racha de cada meta. Botón para crear meta.
4. **Detalle de meta:** progreso, actividades de la meta, racha propia y botón para añadir actividad.
5. **Formulario de meta y de actividad:** campos de la sección 5. El plazo se puede escribir como “X días / semanas / meses” o elegir una fecha.
6. **Temporizador:** pantalla limpia con la tarea, el reloj grande y los botones de pausar y terminar.
7. **Progreso:** rachas (general, mejor racha, por meta) y calendario con los días cumplidos.
8. **Ajustes:** comodín por semana, inicio de semana, Pomodoro, notificaciones, exportar e importar copia de seguridad en JSON, borrar todos los datos (con confirmación).

Navegación inferior en móvil (Hoy, Calendario, Metas, Progreso, Ajustes) y barra lateral en pantallas grandes.

## 8. Plan de tareas: Etapa 1

Cada fase termina con la app funcionando, tests pasando y un commit.

### Fase 0: Base del proyecto

- [x] Crear el proyecto con Vite, React y TypeScript estricto. El nombre de la app es Pasito: usarlo en el título de la página, el README y el manifest.
- [x] Configurar Tailwind con los colores y la tipografía estilo iPhone (sección 4).
- [x] Configurar React Router, Zustand, date-fns (en español), Zod, Vitest y React Testing Library.
- [x] Crear la estructura de carpetas: `src/domain` (lógica pura), `src/data` (repositorio), `src/features`, `src/components`.
- [x] Crear `README.md` y `NOTAS.md`.

**Listo cuando:** `npm run dev`, `npm run build` y `npm test` funcionan.

### Fase 1: Dominio y datos

- [x] Definir los tipos de la sección 5.
- [x] Implementar `DataRepository` y `LocalRepository` con Dexie.
- [x] Implementar el cálculo de ocurrencias por recurrencia, incluyendo actividades movidas.
- [x] Implementar estados de ocurrencia, versión corta, progreso de meta y rachas con comodín.
- [x] Tests unitarios de todo lo anterior.

**Listo cuando:** los tests de dominio pasan y cubren los casos de la sección 6.

### Fase 2: Metas y actividades

- [x] Pantalla de lista de metas y formulario para crear, editar y archivar metas.
- [x] Detalle de meta con sus actividades y formulario de actividad (frecuencia y duración).
- [x] Conversión de “en X días, semanas o meses” a fecha límite.

**Listo cuando:** se puede crear una meta con actividades y los datos siguen ahí al recargar la página.

### Fase 3: Pantalla Hoy

- [x] Mostrar las ocurrencias de hoy y las tareas secundarias.
- [x] Marcar como hecha, omitir y mover a otro día.
- [x] Sección “Pendientes” con las tres opciones de la sección 6.
- [x] Botón “Versión corta” con la duración propuesta.

**Listo cuando:** se puede completar el flujo diario de una meta de principio a fin.

### Fase 4: Calendario

- [x] Vistas de día, semana y mes.
- [x] Detalle de un día y creación de tareas secundarias.
- [x] Colores por relevancia de la meta.

**Listo cuando:** las actividades de las metas aparecen en las fechas correctas y las tareas sueltas se pueden añadir.

### Fase 5: Temporizador

- [x] Pantalla del temporizador con modos bloque único y Pomodoro.
- [x] Cálculo por hora de inicio, pausa y reanudación.
- [x] Sonido, notificación y pregunta “¿Terminaste?” al final.
- [x] Integración con el botón de cada tarjeta y con la versión corta.

**Listo cuando:** el tiempo es correcto aunque se cambie de pestaña y al terminar se registra el log.

### Fase 6: Progreso y rachas

- [x] Pantalla de progreso con racha general, mejor racha y racha por meta.
- [x] Barras de progreso de cada meta y días restantes.
- [x] Mensajes de ánimo cortos y animación suave al subir la racha.

**Listo cuando:** las rachas coinciden con los tests de dominio y se ven en las pantallas Hoy, Metas y Progreso.

### Fase 7: Recordatorios, ajustes y copia de seguridad

- [x] Notificaciones locales para actividades con hora.
- [x] Pantalla de ajustes (sección 7).
- [x] Exportar e importar JSON con validación Zod.
- [x] Borrar todos los datos con confirmación.

**Listo cuando:** se puede exportar, borrar todo e importar y recuperar exactamente lo mismo.

### Fase 8: PWA, pulido y despliegue

- [x] Configurar vite-plugin-pwa para que la app sea instalable (manifest, iconos y service worker) sin quitarle su uso como web normal en el navegador. Comprobar que las rutas no den error 404 al recargar la página.
- [x] Revisar accesibilidad, contraste y uso en teléfono.
- [x] Estados vacíos amables (por ejemplo, “Aún no tienes metas. Crea la primera”).
- [x] Desplegar en un hosting estático gratuito y documentarlo en el README.

**Listo cuando:** la app se puede usar desde su dirección web y también instalarse desde el navegador, las rutas funcionan al recargar y está publicada.

## 9. Backend (Etapa 3)

**No se desarrolla en la Etapa 1.** Esta sección guía las decisiones para que la Etapa 1 deje todo preparado.

### Tecnologías

- **Node.js + TypeScript + Fastify** (API REST).
- **PostgreSQL** como base de datos (SQLite es aceptable para empezar en local).
- **Drizzle ORM** para tablas y migraciones.
- **Zod** para validar todo lo que entra (se reutilizan los esquemas del frontend).
- **argon2** para guardar contraseñas.
- Sesiones con **cookie httpOnly**, `SameSite` y `Secure`.
- Variables de entorno en `.env`, nunca dentro del código.

### Tablas

`users`, `goals`, `activities`, `simple_tasks`, `activity_logs` y `settings`, con la misma forma que los tipos de la sección 5 y una columna `user_id` en cada una. Índices por `user_id` y por fecha.

### Endpoints (resumen)

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- CRUD de `/goals`, `/activities`, `/tasks`, `/logs` y `/settings`, siempre limitado al usuario con la sesión iniciada.
- `GET /sync?since=...` y `POST /sync` para sincronizar cambios.
- `POST /import` para subir los datos locales de la Etapa 1 a la cuenta recién creada.

### Seguridad mínima

- Comprobar en **cada** endpoint que el recurso pertenece al usuario.
- Límite de intentos en login y registro.
- CORS restringido al dominio de la app.
- Registros de errores sin datos personales.
- Tests de la API, incluyendo que un usuario no pueda leer datos de otro.

### Migración desde la Etapa 1

Al crear cuenta, la app ofrece **subir los datos locales** a la nube. El frontend cambia de `LocalRepository` a `RemoteRepository` sin tocar las pantallas.

## 10. Etapas 2 y 4 (guía)

- **Etapa 2, plantillas:** archivo de datos con metas comunes (por ejemplo “Aprender React”, “Preparar un examen”, “Ordenar mi espacio”), cada una con actividades sugeridas, frecuencia y duración. Al elegir una, se rellena el formulario de meta y el usuario puede editarla.
- **Etapa 4, agente de IA:** una función intermediaria en el servidor (la clave del servicio de IA nunca va en el frontend) que recibe la meta, el plazo y el tiempo disponible, y devuelve actividades sugeridas con el mismo formato de las plantillas. Si el servicio falla o se agota la cuota, la app sigue funcionando con las plantillas.
- **Versión de escritorio:** empaquetar la web con Tauri o Electron.

## 11. Fuera de alcance de la Etapa 1

Cuentas de usuario, servidor, base de datos, sincronización entre dispositivos, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio.
