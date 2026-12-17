# AGENTS.md — Backend (Etapa 3)

Guía para agentes que trabajen en el backend de **Pasito**. La especificación autoritativa es [`../Task.md`](../Task.md), sección 9 (y secciones 5 y 6 para el modelo de datos y las reglas).

> **Importante:** el backend **no se desarrolla en la Etapa 1**. La Etapa 1 es solo frontend con almacenamiento local en el navegador. No crear código de backend, tablas ni endpoints hasta que comience la Etapa 3.

## Rol del backend

API REST para cuentas de usuario, sincronización y almacenamiento en la nube. El frontend de la Etapa 1 debe quedar preparado para cambiar de `LocalRepository` a `RemoteRepository` sin tocar las pantallas.

## Stack

| Necesidad | Elección |
| --- | --- |
| Runtime y lenguaje | Node.js + TypeScript |
| API | Fastify (REST) |
| Base de datos | PostgreSQL (SQLite aceptable para empezar en local) |
| ORM y migraciones | Drizzle ORM |
| Validación | Zod (reutilizando los esquemas del frontend) |
| Contraseñas | argon2 |
| Sesiones | Cookie `httpOnly`, `SameSite` y `Secure` |
| Configuración | Variables de entorno en `.env`, nunca dentro del código |

## Modelo de datos

Tablas `users`, `goals`, `activities`, `simple_tasks`, `activity_logs` y `settings`, con la misma forma que los tipos de la sección 5 de `Task.md` y una columna `user_id` en cada una. Índices por `user_id` y por fecha.

Reglas heredadas del modelo:
- Todos los `id` son UUID.
- Las fechas son `YYYY-MM-DD` (sin horas ni zonas horarias).
- Las ocurrencias de actividades no se guardan; se calculan desde la recurrencia. Solo se persisten los registros de lo que el usuario marcó, movió u omitió.

## Endpoints (resumen)

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`.
- CRUD de `/goals`, `/activities`, `/tasks`, `/logs` y `/settings`, siempre limitado al usuario de la sesión.
- `GET /sync?since=...` y `POST /sync` para sincronizar cambios.
- `POST /import` para subir los datos locales de la Etapa 1 a la cuenta recién creada.

## Seguridad mínima (obligatoria)

- Comprobar en **cada** endpoint que el recurso pertenece al usuario de la sesión.
- Límite de intentos en login y registro.
- CORS restringido al dominio de la app.
- Registros de errores sin datos personales.
- Tests de la API, incluyendo que un usuario no pueda leer datos de otro.
- Validar toda entrada con Zod; reutilizar los esquemas del frontend cuando aplique.
- Contraseñas con argon2; sesiones con cookie `httpOnly`, `SameSite` y `Secure`.
- Variables de entorno en `.env`; nunca claves ni secretos en el código.

## Migración desde la Etapa 1

Al crear una cuenta, la app ofrece **subir los datos locales** a la nube (`POST /import`). El frontend pasa de `LocalRepository` a `RemoteRepository` sin cambiar las pantallas.

## Relación con la Etapa 4 (guía)

El agente de IA de la Etapa 4 usa una función intermediaria en el servidor: la clave del servicio de IA nunca va en el frontend. Si el servicio falla o se agota la cuota, la app sigue funcionando con las plantillas.

## Convenciones

- TypeScript estricto; nada de `any` sin justificación (regla general del repositorio).
- Misma terminología y forma de datos que el frontend (sección 5 de `Task.md`).
- Documentar en [`README.md`](./README.md) cómo instalar, ejecutar, migrar y probar cuando el backend exista.
- Cualquier duda o decisión no definida en `Task.md` va a [`../NOTAS.md`](../NOTAS.md).

## Comandos

Pendientes de definir al crear el proyecto en la Etapa 3 (por ejemplo, scripts de desarrollo, build, migraciones y tests dentro de `backend/`). No inventar un proyecto backend antes de esa etapa.

## Referencias

- [`../Task.md`](../Task.md) — sección 9 (backend) y sección 5 (modelo de datos).
- [`README.md`](./README.md) — resumen del backend planificado.
- [`../NOTAS.md`](../NOTAS.md) — dudas y decisiones abiertas.
