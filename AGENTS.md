# AGENTS.md — Pasito

Guía general para agentes que trabajan en este repositorio. La especificación completa y autoritativa del producto está en [`Task.md`](./Task.md); este documento resume el contexto operativo y las reglas que no se deben romper.

## Fuente de verdad

- [`Task.md`](./Task.md) define producto, alcance, modelo de datos, reglas de negocio, pantallas, fases y guía del backend.
- No agregar funciones que no estén en `Task.md`. Si algo no está claro, anotarlo en [`NOTAS.md`](./NOTAS.md) en lugar de inventarlo.
- Cada área tiene su propia guía:
  - [`frontend/AGENTS.md`](./frontend/AGENTS.md): app Pasito (Etapa 1).
  - [`backend/AGENTS.md`](./backend/AGENTS.md): API REST prevista para la Etapa 3.
- [`README.md`](./README.md) documenta el repositorio y la app. Mantenerlo actualizado (instalar, ejecutar, probar y desplegar).

## Estado y alcance

- **Etapa 1 (actual):** app web/PWA para una sola persona, con todos los datos guardados en el navegador. Sin servidor ni cuentas. Se implementa en `frontend/`.
- **Etapas 2 y 4:** plantillas de metas y agente de IA + versión de escritorio. Quedan como guía en `Task.md`; no se implementan ahora.
- **Etapa 3 (backend):** no se desarrolla en la Etapa 1. La carpeta `backend/` está reservada para esa etapa.
- **Fuera de alcance de la Etapa 1:** cuentas de usuario, servidor, base de datos, sincronización entre dispositivos, notificaciones push, modo oscuro, plantillas, IA y versión de escritorio.

## Estructura del repositorio

| Ruta | Rol |
| --- | --- |
| `Task.md` | Especificación completa del producto y plan de fases. |
| `README.md` | README del repositorio y la app: instalación, ejecución, pruebas y despliegue. |
| `NOTAS.md` | Dudas abiertas y decisiones tomadas fuera de la especificación. |
| `AGENTS.md` | Este archivo: reglas generales para agentes. |
| `frontend/` | App Pasito: Vite + React + TypeScript (Etapa 1). Contiene `AGENTS.md` y `README.md`. |
| `backend/` | Reservado para la API REST de la Etapa 3. Contiene `AGENTS.md` y `README.md`; sin código todavía. |

## Reglas de trabajo (obligatorias)

1. Trabajar **fase por fase**, en el orden de la sección 8 de `Task.md`. No empezar una fase sin terminar la anterior.
2. Al terminar cada fase: la app compila, los tests pasan y se hace un commit con un mensaje claro.
3. Usar **TypeScript estricto** (`strict: true`). Nada de `any` sin justificación.
4. Toda la lógica de negocio (recurrencias, rachas, versión corta, mover actividades) va en funciones **puras y con tests**, separada de los componentes de React.
5. El acceso a los datos va detrás de una **interfaz de repositorio** (`DataRepository`), para cambiar el almacenamiento local por un backend en la Etapa 3 sin reescribir la app.
6. Todo el texto visible de la app va en **español**. Las fechas se guardan como `YYYY-MM-DD` (sin horas ni zonas horarias) y se calculan siempre en hora local.
7. Accesibilidad básica: botones con etiquetas, contraste suficiente, navegación con teclado y objetivos táctiles de al menos 44 px.
8. Diseño **mobile-first**: debe verse bien en un teléfono y también en una computadora.
9. No añadir funciones que no estén en `Task.md`. Si algo no está claro, dejar una nota en `NOTAS.md` en lugar de inventar.
10. Mantener `README.md` con cómo instalar, ejecutar, probar y desplegar.

## Convenciones de idioma

- Textos visibles de la app y documentación del repositorio: **español**.
- Código, identificadores, nombres de archivos y tipos: **inglés** (como en los tipos de `Task.md`).
- Nombres de la app: usar **Pasito** en el título de la página, el README y el manifest.

## Verificación y comandos (Etapa 1)

Cuando el proyecto esté generado en `frontend/`:

```bash
cd frontend
npm install
npm run dev     # desarrollo
npm run build   # compilación
npm test        # tests (Vitest + React Testing Library)
```

Los criterios de "Listo cuando" de cada fase están en la sección 8 de `Task.md`. Actualizar los checkboxes de `Task.md` solo cuando el resultado se haya verificado.

## Flujo para agentes por área

- Para cambios de app/PWA en Etapa 1, leer primero `Task.md` y [`frontend/AGENTS.md`](./frontend/AGENTS.md).
- Para planificación o tareas de la Etapa 3, leer `Task.md` sección 9 y [`backend/AGENTS.md`](./backend/AGENTS.md). No crear código de backend durante la Etapa 1.
- Si detectás una decisión no definida en `Task.md`, agregarla a `NOTAS.md` con el contexto; no resolverla silenciosamente dentro del código.
