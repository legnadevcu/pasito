# Backend de Pasito (Etapa 3)

> **Estado:** pendiente. El backend **no forma parte de la Etapa 1**. Esta carpeta solo contiene la documentación base para cuando comience la Etapa 3.

## Qué hará

API REST para registrar usuarios, guardar sus metas, actividades, tareas, registros y ajustes en la nube, sincronizar cambios y permitir subir los datos locales de la Etapa 1 a una cuenta nueva.

## Stack planificado

- Node.js + TypeScript + Fastify (API REST)
- PostgreSQL (SQLite aceptable para empezar en local)
- Drizzle ORM (tablas y migraciones)
- Zod para validar toda entrada (esquemas reutilizados del frontend)
- argon2 para contraseñas
- Sesiones con cookie `httpOnly`, `SameSite` y `Secure`
- Configuración en `.env`, nunca en el código
- Tests de la API, incluida la aislamiento entre usuarios

## Endpoints previstos

- `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`, `GET /auth/me`
- CRUD de `/goals`, `/activities`, `/tasks`, `/logs` y `/settings`, siempre limitado al usuario con sesión iniciada
- `GET /sync?since=...` y `POST /sync`
- `POST /import` para subir los datos locales de la Etapa 1

## Seguridad mínima

- Comprobar en cada endpoint que el recurso pertenece al usuario.
- Límite de intentos en login y registro.
- CORS restringido al dominio de la app.
- Errores registrados sin datos personales.
- Tests que verifiquen que un usuario no puede leer datos de otro.

## Documentación relacionada

- [`../Task.md`](../Task.md) — sección 9: especificación completa del backend.
- [`AGENTS.md`](./AGENTS.md) — guía para agentes que implementen esta etapa.
- [`../NOTAS.md`](../NOTAS.md) — dudas y decisiones abiertas.
