import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Flame, Pencil, Plus } from 'lucide-react';
import { displayDate, todayKey } from '../../domain/dates';
import { describeGoalStatus, describeRecurrence } from '../../domain/labels';
import { calculateGoalProgress } from '../../domain/progress';
import { calculateStreak } from '../../domain/streaks';
import { RELEVANCE_COLORS, RELEVANCE_LABELS } from '../../domain/types';
import { useAppStore } from '../../state/useAppStore';
import { ProgressBar } from '../../components/ProgressBar';

export function GoalDetail() {
  const { id } = useParams<{ id: string }>();
  const { goals, activities, logs, settings, archiveGoal } = useAppStore();
  const goal = goals.find((g) => g.id === id);

  if (!goal) {
    return (
      <div className="space-y-4">
        <p className="text-[17px] text-muted">Meta no encontrada.</p>
        <Link to="/goals" className="text-[17px] font-semibold text-primary-dark underline">
          Volver a Metas
        </Link>
      </div>
    );
  }

  const today = todayKey();
  const progress = calculateGoalProgress(goal, activities, logs, today);
  const streak = calculateStreak(activities, logs, settings, today, goal.id);
  const goalActivities = activities.filter((activity) => activity.goalId === goal.id);

  return (
    <div className="space-y-5">
      <Link
        to="/goals"
        className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-primary-dark"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        Volver a Metas
      </Link>

      <header className="space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 className="text-[28px] font-bold leading-tight text-ink md:text-[32px]">
              {goal.title}
            </h1>
            <p className="mt-1 flex flex-wrap items-center gap-2 text-[15px] text-muted">
              <span className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: RELEVANCE_COLORS[goal.relevance] }}
                />
                Relevancia {RELEVANCE_LABELS[goal.relevance]}
              </span>
              <span>· {describeGoalStatus(goal.status)}</span>
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              to={`/goals/${goal.id}/edit`}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-4 py-2 text-[15px] font-semibold text-ink"
            >
              <Pencil aria-hidden="true" size={16} />
              Editar
            </Link>
            {goal.status !== 'archivada' ? (
              <button
                type="button"
                onClick={() => void archiveGoal(goal.id)}
                className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-4 py-2 text-[15px] font-semibold text-ink"
              >
                Archivar
              </button>
            ) : null}
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
        <ProgressBar value={progress.percent} label={`Progreso de ${goal.title}`} />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-[15px] text-muted">
          <span>
            {progress.percent}% · {progress.completed}/{progress.total} ocurrencias completadas
          </span>
          <span>
            {progress.overdue
              ? 'Plazo vencido'
              : `${progress.daysRemaining} ${progress.daysRemaining === 1 ? 'día restante' : 'días restantes'}`}
          </span>
        </div>
        <p className="mt-2 text-[15px] text-muted">
          Inicio: {displayDate(goal.startDate)} · Límite: {displayDate(goal.deadline)}
        </p>
        <p className="mt-2 inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink">
          <Flame aria-hidden="true" className="text-accent" size={18} />
          Racha de la meta: {streak.current} {streak.current === 1 ? 'día' : 'días'}
          <span className="font-normal text-muted">· Mejor: {streak.best}</span>
        </p>
      </section>

      <section aria-labelledby="actividades-meta" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="actividades-meta" className="text-[17px] font-semibold text-ink">
            Actividades
          </h2>
          <Link
            to={`/goals/${goal.id}/activities/new`}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white"
          >
            <Plus aria-hidden="true" size={18} />
            Añadir actividad
          </Link>
        </div>
        {goalActivities.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-4 text-[15px] text-muted">
            Esta meta todavía no tiene actividades.
          </p>
        ) : (
          <ul className="space-y-3">
            {goalActivities.map((activity) => (
              <li
                key={activity.id}
                className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-[17px] font-semibold text-ink">{activity.title}</h3>
                  <Link
                    to={`/activities/${activity.id}/edit`}
                    aria-label={`Editar actividad ${activity.title}`}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-3 py-2 text-[15px] font-semibold text-ink"
                  >
                    <Pencil aria-hidden="true" size={16} />
                    Editar
                  </Link>
                </div>
                <p className="text-[15px] text-muted">
                  {describeRecurrence(activity.recurrence)} · {activity.durationMin} min
                  {activity.timeOfDay ? ` · ${activity.timeOfDay}` : ''}
                </p>
                <p className="text-[15px] text-muted">
                  Del {displayDate(activity.startDate)} al {displayDate(activity.endDate)}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
