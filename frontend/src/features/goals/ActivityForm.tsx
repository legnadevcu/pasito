import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { todayKey } from '../../domain/dates';
import { DAYS_OF_WEEK } from '../../domain/labels';
import type { Recurrence } from '../../domain/types';
import { useAppStore } from '../../state/useAppStore';

type RecurrenceType = Recurrence['type'];

export function ActivityForm() {
  const { id, goalId: goalIdParam } = useParams<{ id?: string; goalId?: string }>();
  const navigate = useNavigate();
  const { goals, activities, addActivity, updateActivity } = useAppStore();
  const editing = id ? activities.find((activity) => activity.id === id) : undefined;
  const goalId = editing?.goalId ?? goalIdParam ?? '';
  const goal = goals.find((g) => g.id === goalId);

  const [title, setTitle] = useState(editing?.title ?? '');
  const [durationMin, setDurationMin] = useState(String(editing?.durationMin ?? 30));
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>(
    editing?.recurrence.type ?? 'diaria',
  );
  const [days, setDays] = useState<number[]>(
    editing?.recurrence.type === 'dias_semana' ? editing.recurrence.days : [1],
  );
  const [every, setEvery] = useState(
    String(editing?.recurrence.type === 'cada_n_dias' ? editing.recurrence.every : 2),
  );
  const [startDate, setStartDate] = useState(editing?.startDate ?? todayKey());
  const [endDate, setEndDate] = useState(editing?.endDate ?? goal?.deadline ?? todayKey());
  const [timeOfDay, setTimeOfDay] = useState(editing?.timeOfDay ?? '');
  const [error, setError] = useState('');

  if (!goal || (id && !editing)) {
    return (
      <div className="space-y-4">
        <p className="text-[17px] text-muted">Meta o actividad no encontrada.</p>
        <Link to="/goals" className="text-[17px] font-semibold text-primary-dark underline">
          Volver a Metas
        </Link>
      </div>
    );
  }

  const toggleDay = (day: number) => {
    setDays((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day].sort((a, b) => a - b),
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('El título es obligatorio.');
      return;
    }
    const duration = Number(durationMin);
    if (!Number.isFinite(duration) || duration < 1) {
      setError('La duración debe ser de al menos 1 minuto.');
      return;
    }
    if (!startDate || !endDate) {
      setError('Indica las fechas de inicio y fin.');
      return;
    }
    if (endDate < startDate) {
      setError('La fecha de fin no puede ser anterior al inicio.');
      return;
    }

    let recurrence: Recurrence;
    if (recurrenceType === 'diaria') {
      recurrence = { type: 'diaria' };
    } else if (recurrenceType === 'dias_semana') {
      if (days.length === 0) {
        setError('Elige al menos un día de la semana.');
        return;
      }
      recurrence = { type: 'dias_semana', days: [...days].sort((a, b) => a - b) };
    } else {
      const everyNumber = Number(every);
      if (!Number.isInteger(everyNumber) || everyNumber < 1) {
        setError('La frecuencia debe ser un número entero mayor o igual a 1.');
        return;
      }
      recurrence = { type: 'cada_n_dias', every: everyNumber };
    }

    const base = {
      goalId: goal.id,
      title: cleanTitle,
      durationMin: Math.round(duration),
      recurrence,
      startDate,
      endDate,
      ...(timeOfDay ? { timeOfDay } : {}),
    };

    if (editing) {
      await updateActivity({
        id: editing.id,
        createdAt: editing.createdAt,
        ...base,
      });
    } else {
      await addActivity(base);
    }
    navigate(`/goals/${goal.id}`);
  };

  return (
    <div className="space-y-5">
      <Link
        to={`/goals/${goal.id}`}
        className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-primary-dark"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Volver a la meta
      </Link>

      <div>
        <h1 className="text-[28px] font-bold text-ink md:text-[32px]">
          {editing ? 'Editar actividad' : 'Nueva actividad'}
        </h1>
        <p className="text-[15px] text-muted">Meta: {goal.title}</p>
      </div>

      <form
        onSubmit={(event) => void submit(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
      >
        <label className="block text-[15px] text-muted">
          Título
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[15px] text-muted">
            Duración (minutos)
            <input
              type="number"
              min={1}
              required
              value={durationMin}
              onChange={(event) => setDurationMin(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
          <label className="block text-[15px] text-muted">
            Hora (opcional, para recordatorio)
            <input
              type="time"
              value={timeOfDay}
              onChange={(event) => setTimeOfDay(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
        </div>

        <label className="block text-[15px] text-muted">
          Frecuencia
          <select
            value={recurrenceType}
            onChange={(event) => setRecurrenceType(event.target.value as RecurrenceType)}
            className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink sm:w-1/2"
          >
            <option value="diaria">Todos los días</option>
            <option value="dias_semana">Días de la semana</option>
            <option value="cada_n_dias">Cada N días</option>
          </select>
        </label>

        {recurrenceType === 'dias_semana' ? (
          <fieldset>
            <legend className="text-[15px] text-muted">Días</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {DAYS_OF_WEEK.map((label, index) => {
                const selected = days.includes(index);
                return (
                  <label
                    key={label}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-[15px] font-semibold ${
                      selected
                        ? 'border-primary-dark bg-primary-light text-primary-dark'
                        : 'border-border bg-surface text-ink'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={selected}
                      onChange={() => toggleDay(index)}
                      className="sr-only"
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </fieldset>
        ) : null}

        {recurrenceType === 'cada_n_dias' ? (
          <label className="block text-[15px] text-muted">
            Cada cuántos días
            <input
              type="number"
              min={1}
              step={1}
              value={every}
              onChange={(event) => setEvery(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink sm:w-1/2"
            />
          </label>
        ) : null}

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[15px] text-muted">
            Fecha de inicio
            <input
              type="date"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
          <label className="block text-[15px] text-muted">
            Fecha de fin
            <input
              type="date"
              required
              value={endDate}
              min={startDate}
              onChange={(event) => setEndDate(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
        </div>

        {error ? (
          <p role="alert" className="rounded-xl bg-error/15 px-3 py-2 text-[15px] text-ink">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2">
          <Link
            to={`/goals/${goal.id}`}
            className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-5 py-2 text-[15px] font-semibold text-ink"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white"
          >
            {editing ? 'Guardar cambios' : 'Crear actividad'}
          </button>
        </div>
      </form>
    </div>
  );
}
