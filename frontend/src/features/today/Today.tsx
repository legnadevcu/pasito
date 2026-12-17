import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { CalendarDays, Check, Clock, Flame, MoveRight, Timer, X } from 'lucide-react';
import { addDaysKey, displayWeekday, todayKey } from '../../domain/dates';
import {
  getOccurrenceStatus,
  getOccurrencesForDate,
  getPendingOccurrences,
  type Occurrence,
  type OccurrenceStatus,
} from '../../domain/recurrence';
import { proposeShortDuration } from '../../domain/shortVersion';
import { calculateStreak } from '../../domain/streaks';
import {
  RELEVANCE_COLORS,
  type Activity,
  type Goal,
  type SimpleTask,
} from '../../domain/types';
import { useAppStore } from '../../state/useAppStore';

const buttonSecondary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-[15px] font-semibold text-ink transition-colors hover:bg-primary-light/60';
const buttonPrimary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white transition-opacity hover:opacity-90';

function statusBadge(status: OccurrenceStatus): { label: string; className: string } {
  switch (status) {
    case 'hecha':
      return { label: 'Hecha', className: 'bg-primary-light text-primary-dark' };
    case 'hecha_corta':
      return { label: 'Versión corta', className: 'bg-primary-light text-primary-dark' };
    case 'omitida':
      return { label: 'Omitida', className: 'bg-border/70 text-muted' };
    case 'movida':
      return { label: 'Movida', className: 'bg-primary-light text-primary-dark' };
    case 'pendiente':
      return { label: 'Pendiente', className: 'bg-warning/25 text-ink' };
    case 'programada':
      return { label: 'Programada', className: 'bg-border/70 text-muted' };
  }
}

interface ShortTarget {
  activityId: string;
  date: string;
  title: string;
  minutes: number;
}

export function Today() {
  const navigate = useNavigate();
  const {
    goals,
    activities,
    tasks,
    logs,
    settings,
    setOccurrenceStatus,
    moveOccurrence,
    toggleTask,
  } = useAppStore();
  const today = todayKey();
  const occurrences = getOccurrencesForDate(activities, logs, today);
  const pending = getPendingOccurrences(activities, logs, today);
  const tasksToday = tasks.filter((task) => task.date === today);
  const streak = calculateStreak(activities, logs, settings, today);

  const goalsById = new Map<string, Goal>(goals.map((goal) => [goal.id, goal]));
  const activitiesById = new Map<string, Activity>(
    activities.map((activity) => [activity.id, activity]),
  );

  const [shortTarget, setShortTarget] = useState<ShortTarget | null>(null);
  const [shortMinutes, setShortMinutes] = useState(5);
  const [movingKey, setMovingKey] = useState<string | null>(null);
  const [moveDate, setMoveDate] = useState(addDaysKey(today, 1));

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Buenos días' : hour < 19 ? 'Buenas tardes' : 'Buenas noches';

  const openShortDialog = (activity: Activity, occurrence: Occurrence) => {
    const proposed = proposeShortDuration(activity.durationMin);
    setShortMinutes(proposed);
    setShortTarget({
      activityId: activity.id,
      date: occurrence.date,
      title: activity.title,
      minutes: proposed,
    });
  };

  const confirmShort = () => {
    if (!shortTarget) return;
    const minutes = Math.max(5, Math.round(shortMinutes) || 5);
    navigate(
      `/timer?activity=${encodeURIComponent(shortTarget.activityId)}&date=${shortTarget.date}&short=1&minutes=${minutes}`,
    );
    setShortTarget(null);
  };

  const openTimer = (activity: Activity, occurrence: Occurrence) => {
    navigate(`/timer?activity=${encodeURIComponent(activity.id)}&date=${occurrence.date}`);
  };

  const openTaskTimer = (task: SimpleTask) => {
    navigate(`/timer?task=${encodeURIComponent(task.id)}&date=${task.date}`);
  };

  const confirmMove = (occurrence: Occurrence) => {
    if (!moveDate || moveDate === occurrence.date) return;
    void moveOccurrence(occurrence.activityId, occurrence.originalDate, moveDate);
    setMovingKey(null);
    setMoveDate(addDaysKey(today, 1));
  };

  const renderOccurrence = (occurrence: Occurrence, mode: 'today' | 'pending') => {
    const activity = activitiesById.get(occurrence.activityId);
    if (!activity) return null;
    const goal = goalsById.get(occurrence.goalId);
    const status = getOccurrenceStatus(occurrence, logs, today);
    const key = `${occurrence.activityId}|${occurrence.date}`;
    const badge = statusBadge(status);
    const finished = status === 'hecha' || status === 'hecha_corta' || status === 'omitida';
    const shortAvailable = activity.durationMin >= 15;

    return (
      <li
        key={`${mode}-${key}`}
        className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="mt-2 h-3 w-3 shrink-0 rounded-full"
            style={{ backgroundColor: goal ? RELEVANCE_COLORS[goal.relevance] : '#E8E2D9' }}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-[17px] font-semibold text-ink">{activity.title}</h3>
              <span className={`rounded-full px-3 py-1 text-[13px] font-semibold ${badge.className}`}>
                {badge.label}
              </span>
            </div>
            <p className="text-[15px] text-muted">
              {goal ? goal.title : 'Meta'}
              {mode === 'pending' ? ` · ${displayWeekday(occurrence.date)}` : ''}
            </p>
            <p className="mt-1 flex flex-wrap items-center gap-3 text-[15px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Clock aria-hidden="true" size={16} />
                {activity.durationMin} min
              </span>
              {activity.timeOfDay ? <span>{activity.timeOfDay}</span> : null}
              {occurrence.moved ? <span>Movida desde {occurrence.originalDate}</span> : null}
            </p>

            {!finished && mode === 'today' ? (
              <div className="mt-3 flex flex-wrap gap-2">
                <button type="button" className={buttonPrimary} onClick={() => openTimer(activity, occurrence)}>
                  <Timer aria-hidden="true" size={18} />
                  Temporizador
                </button>
                {shortAvailable ? (
                  <button
                    type="button"
                    className={buttonSecondary}
                    onClick={() => openShortDialog(activity, occurrence)}
                  >
                    Versión corta
                  </button>
                ) : null}
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => void setOccurrenceStatus(occurrence.activityId, occurrence.date, 'hecha')}
                >
                  <Check aria-hidden="true" size={18} />
                  Hecha
                </button>
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => void setOccurrenceStatus(occurrence.activityId, occurrence.date, 'omitida')}
                >
                  <X aria-hidden="true" size={18} />
                  Omitir
                </button>
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => {
                    setMovingKey(key);
                    setMoveDate(addDaysKey(today, 1));
                  }}
                >
                  <MoveRight aria-hidden="true" size={18} />
                  Mover
                </button>
              </div>
            ) : null}

            {!finished && mode === 'pending' ? (
              <div className="mt-3 flex flex-wrap gap-2">
                {shortAvailable ? (
                  <button
                    type="button"
                    className={buttonPrimary}
                    onClick={() => openShortDialog(activity, occurrence)}
                  >
                    Hacerla en versión corta
                  </button>
                ) : (
                  <button
                    type="button"
                    className={buttonPrimary}
                    onClick={() => openTimer(activity, occurrence)}
                  >
                    Hacerla ahora
                  </button>
                )}
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => {
                    setMovingKey(key);
                    setMoveDate(addDaysKey(today, 1));
                  }}
                >
                  <MoveRight aria-hidden="true" size={18} />
                  Mover
                </button>
                <button
                  type="button"
                  className={buttonSecondary}
                  onClick={() => void setOccurrenceStatus(occurrence.activityId, occurrence.date, 'omitida')}
                >
                  <X aria-hidden="true" size={18} />
                  Omitir
                </button>
              </div>
            ) : null}

            {movingKey === key ? (
              <div className="mt-3 flex flex-wrap items-end gap-2 rounded-2xl bg-background p-3">
                <label className="text-[15px] text-muted">
                  Mover a otro día
                  <input
                    type="date"
                    aria-label="Nueva fecha"
                    value={moveDate}
                    onChange={(event) => setMoveDate(event.target.value)}
                    className="mt-1 block min-h-[44px] rounded-xl border border-border bg-surface px-3 py-2 text-[17px] text-ink"
                  />
                </label>
                <button
                  type="button"
                  className={buttonPrimary}
                  disabled={!moveDate || moveDate === occurrence.date}
                  onClick={() => confirmMove(occurrence)}
                >
                  Confirmar
                </button>
                <button type="button" className={buttonSecondary} onClick={() => setMovingKey(null)}>
                  Cancelar
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </li>
    );
  };

  return (
    <div className="space-y-6">
      <header className="space-y-1">
        <p className="text-[15px] capitalize text-muted">{displayWeekday(today)}</p>
        <h1 className="text-[28px] font-bold leading-tight text-ink md:text-[32px]">{greeting}</h1>
      </header>

      <section
        aria-label="Racha general"
        className="flex items-center gap-4 rounded-2xl border border-border bg-surface p-4 shadow-soft"
      >
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-accent/20">
          <Flame aria-hidden="true" className="text-accent" size={26} />
        </span>
        <div>
          <p className="text-[17px] font-semibold text-ink">
            {streak.current === 0
              ? 'Tu racha empieza hoy'
              : `${streak.current} ${streak.current === 1 ? 'día' : 'días'} de racha`}
          </p>
          <p className="text-[15px] text-muted">Mejor racha: {streak.best}</p>
        </div>
      </section>

      <section aria-labelledby="hoy-title" className="space-y-3">
        <h2 id="hoy-title" className="text-[17px] font-semibold text-ink">
          Actividades de hoy
        </h2>
        {occurrences.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-4 text-[15px] text-muted">
            No tienes actividades para hoy.
          </p>
        ) : (
          <ul className="space-y-3">{occurrences.map((occ) => renderOccurrence(occ, 'today'))}</ul>
        )}
      </section>

      <section aria-labelledby="tareas-title" className="space-y-3">
        <h2 id="tareas-title" className="text-[17px] font-semibold text-ink">
          Tareas de hoy
        </h2>
        {tasksToday.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-4 text-[15px] text-muted">
            No hay tareas sueltas para hoy. Puedes añadirlas desde el calendario.
          </p>
        ) : (
          <ul className="space-y-3">
            {tasksToday.map((task) => (
              <li
                key={task.id}
                className="flex flex-wrap items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <label className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => void toggleTask(task.id)}
                    className="h-5 w-5 accent-primary-dark"
                  />
                  <span
                    className={`text-[17px] ${task.done ? 'text-muted line-through' : 'text-ink'}`}
                  >
                    {task.title}
                  </span>
                </label>
                <span className="flex flex-wrap items-center gap-2 text-[15px] text-muted">
                  {task.durationMin ? (
                    <span className="inline-flex items-center gap-1">
                      <Clock aria-hidden="true" size={16} />
                      {task.durationMin} min
                    </span>
                  ) : null}
                  {task.timeOfDay ? <span>{task.timeOfDay}</span> : null}
                </span>
                {!task.done ? (
                  <button
                    type="button"
                    className={buttonSecondary}
                    aria-label={`Iniciar temporizador para ${task.title}`}
                    onClick={() => openTaskTimer(task)}
                  >
                    <Timer aria-hidden="true" size={18} />
                    Temporizador
                  </button>
                ) : null}
              </li>
            ))}
          </ul>
        )}
      </section>

      {pending.length > 0 ? (
        <section aria-labelledby="pendientes-title" className="space-y-3">
          <div>
            <h2 id="pendientes-title" className="text-[17px] font-semibold text-ink">
              Pendientes
            </h2>
            <p className="text-[15px] text-muted">
              No pasa nada. Puedes hacerlas ahora en versión corta, moverlas u omitirlas.
            </p>
          </div>
          <ul className="space-y-3">{pending.map((occ) => renderOccurrence(occ, 'pending'))}</ul>
        </section>
      ) : null}

      <p className="flex items-center justify-center gap-2 pt-2 text-[15px] text-muted">
        <CalendarDays aria-hidden="true" size={16} />
        Revisa el calendario para ver lo que viene.
      </p>

      {shortTarget ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-ink/40 p-4"
          role="presentation"
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="short-title"
            className="w-full max-w-sm rounded-2xl border border-border bg-surface p-5 shadow-soft"
          >
            <h2 id="short-title" className="text-[17px] font-semibold text-ink">
              Versión corta
            </h2>
            <p className="mt-1 text-[15px] text-muted">
              {shortTarget.title}. Puedes ajustar la duración antes de empezar.
            </p>
            <label className="mt-4 block text-[15px] text-muted">
              Minutos
              <input
                type="number"
                min={5}
                step={5}
                value={shortMinutes}
                onChange={(event) => setShortMinutes(Number(event.target.value))}
                className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
              />
            </label>
            <div className="mt-4 flex flex-wrap justify-end gap-2">
              <button type="button" className={buttonSecondary} onClick={() => setShortTarget(null)}>
                Cancelar
              </button>
              <button type="button" className={buttonPrimary} onClick={confirmShort}>
                Empezar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
