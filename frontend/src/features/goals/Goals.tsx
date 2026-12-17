import { Link } from 'react-router-dom';
import { Flame, Plus } from 'lucide-react';
import { displayDate, todayKey } from '../../domain/dates';
import { describeGoalStatus } from '../../domain/labels';
import { calculateGoalProgress } from '../../domain/progress';
import { calculateAllStreaks } from '../../domain/streaks';
import { RELEVANCE_COLORS, RELEVANCE_LABELS } from '../../domain/types';
import { useAppStore } from '../../state/useAppStore';
import { ProgressBar } from '../../components/ProgressBar';

export function Goals() {
  const { goals, activities, logs, settings } = useAppStore();
  const today = todayKey();
  const streaks = calculateAllStreaks(goals, activities, logs, settings, today);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-[28px] font-bold text-ink md:text-[32px]">Metas</h1>
        <Link
          to="/goals/new"
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          <Plus aria-hidden="true" size={18} />
          Nueva meta
        </Link>
      </header>

      {goals.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-border bg-surface p-6 text-center text-[17px] text-muted">
          Aún no tienes metas. Crea la primera.
        </p>
      ) : (
        <ul className="space-y-3">
          {goals.map((goal) => {
            const progress = calculateGoalProgress(goal, activities, logs, today);
            const goalStreak = streaks.byGoal[goal.id]?.current ?? 0;
            return (
              <li key={goal.id}>
                <Link
                  to={`/goals/${goal.id}`}
                  className="block rounded-2xl border border-border bg-surface p-4 shadow-soft transition-colors hover:bg-primary-light/30"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <h2 className="text-[17px] font-semibold text-ink">{goal.title}</h2>
                    <span className="inline-flex items-center gap-2 rounded-full bg-background px-3 py-1 text-[13px] font-semibold text-ink">
                      <span
                        aria-hidden="true"
                        className="h-2.5 w-2.5 rounded-full"
                        style={{ backgroundColor: RELEVANCE_COLORS[goal.relevance] }}
                      />
                      Relevancia {RELEVANCE_LABELS[goal.relevance]}
                    </span>
                  </div>
                  <p className="mt-1 text-[15px] text-muted">
                    {describeGoalStatus(goal.status)} · Fecha límite: {displayDate(goal.deadline)}
                  </p>
                  <div className="mt-3">
                    <ProgressBar value={progress.percent} label={`Progreso de ${goal.title}`} />
                    <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[15px] text-muted">
                      <span>
                        {progress.percent}% ({progress.completed}/{progress.total})
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Flame aria-hidden="true" className="text-accent" size={16} />
                        {goalStreak} {goalStreak === 1 ? 'día' : 'días'}
                      </span>
                    </div>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
