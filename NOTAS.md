# NOTAS

Lugar para dudas y decisiones que no están definidas en `Task.md`. Regla 9 de trabajo: si algo no está claro, se anota acá en lugar de inventarlo dentro del código.

## Decisiones iniciales

- **Estructura separada:** el repositorio se organiza en `frontend/` (app Vite + React de la Etapa 1) y `backend/` (reservado para la Etapa 3). Las guías de cada área viven en `frontend/AGENTS.md` y `backend/AGENTS.md`; las generales en `AGENTS.md`.
- **Idioma de la documentación:** español, igual que la especificación y la interfaz del producto.

## Dudas abiertas

- **Conversión de “en X meses” a fecha límite** (Fase 2): `Task.md` no define si un mes equivale a un mes calendario o a 30 días, ni si el día de hoy cuenta. Definir antes de implementar la conversión.
- **Semana del comodín:** `Task.md` dice “por semana” pero no aclara si esa semana sigue `weekStartsOn` de Ajustes. Asumir que sí salvo que se decida otra cosa.
- **Mejor racha:** `Task.md` dice “también se guarda la mejor racha” y a la vez que “la racha se calcula a partir de los logs, no se guarda como un número aparte”. Propuesta: derivar la mejor racha de los logs (máximo histórico) sin contador manual. Confirmar antes de la Fase 6.
