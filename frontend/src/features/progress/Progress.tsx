import { useState } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import {
  displayDate,
  getMonthCalendarDays,
  shiftMonthKey,
  todayKey,
} from '../../domain/dates';
import { DAYS_OF_WEEK } from '../../domain/labels';
import { calculateGoalProgress } from '../../domain/progress';
import { calculateAllStreaks } from '../../domain/streaks';
import { useAppStore } from '../../state/useAppStore';
import { ProgressBar } from '../../components/ProgressBar';

function motivationalMessage(current: number): string {
  if (current === 0) return 'Hoy es un buen día para empezar.';
  if (current <= 2) return 'Cada paso cuenta.';
  if (current <= 6) return '¡Vas tomando ritmo!';
  return '¡Imparable! Sigue así.';
}

export function Progress() {
  const { goals, activities, logs, settings } = useAppStore();
  const today = todayKey();
  const [monthKey, setMonthKey] = useState(today);
  const streaks = calculateAllStreaks(goals, activities, logs, settings, today);
  const completedDays = new Set(
    logs
      .filter((log) => log.status === 'hecha' || log.status === 'hecha_corta')
      .map((log) => log.date),
  );
  const monthDays = getMonthCalendarDays(monthKey, settings.weekStartsOn);
  const weekdayLabels =
    settings.weekStartsOn === 1
      ? [...DAYS_OF_WEEK.slice(1), DAYS_OF_WEEK[0]]
      : DAYS_OF_WEEK;

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-[28px] font-bold text-ink md:text-[32px]">Progreso</h1>
        <p className="text-[15px] text-muted">{motivationalMessage(streaks.general.current)}</p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2" aria-label="Rachas">
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
          <p className="flex items-center gap-2 text-[15px] text-muted">
            <Flame aria-hidden="true" className="text-accent" size={18} />
            Racha general
          </p>
          <p className="mt-1 text-[28px] font-bold text-ink">
            {streaks.general.current}{' '}
            <span className="text-[17px] font-normal text-muted">
              {streaks.general.current === 1 ? 'día' : 'días'}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
          <p className="flex items-center gap-2 text-[15px] text-muted">
            <Flame aria-hidden="true" className="text-accent" size={18} />
            Mejor racha
          </p>
          <p className="mt-1 text-[28px] font-bold text-ink">
            {streaks.general.best}{' '}
            <span className="text-[17px] font-normal text-muted">
              {streaks.general.best === 1 ? 'día' : 'días'}
            </span>
          </p>
        </div>
      </section>

      <section aria-labelledby="calendario-cumplidos" className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 id="calendario-cumplidos" className="text-[17px] font-semibold text-ink">
            Días cumplidos
          </h2>
          <div className="flex items-center gap-2">
            <button
              type="button"
              aria-label="Mes anterior"
              onClick={() => setMonthKey(shiftMonthKey(monthKey, -1))}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-surface text-ink"
            >
              <ChevronLeft aria-hidden="true" />
            </button>
            <span className="min-w-[130px] text-center text-[15px] font-semibold capitalize text-ink">
              {displayDate(monthKey, 'MMMM yyyy')}
            </span>
            <button
              type="button"
              aria-label="Mes siguiente"
              onClick={() => setMonthKey(shiftMonthKey(monthKey, 1))}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-surface text-ink"
            >
              <ChevronRight aria-hidden="true" />
            </button>
          </div>
        </div>
        <div className="mt-3 grid grid-cols-7 gap-1 text-center text-[13px] font-semibold text-muted">
          {weekdayLabels.map((label) => (
            <div key={label} className="py-1">
              {label}
            </div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {monthDays.map((day) => {
            const inMonth = day.slice(0, 7) === monthKey.slice(0, 7);
            const done = completedDays.has(day);
            return (
              <div key={day} className="flex items-center justify-center py-0.5">
                <span
                  aria-label={`${displayDate(day)}${done ? ': día cumplido' : ''}`}
                  className={`flex h-8 w-8 items-center justify-center rounded-full text-[15px] ${
                    done
                      ? 'bg-primary-dark font-semibold text-white'
                      : inMonth
                        ? 'text-ink'
                        : 'text-muted/40'
                  }`}
                >
                  {Number(day.slice(8, 10))}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      <section aria-labelledby="racha-metas" className="space-y-3">
        <h2 id="racha-metas" className="text-[17px] font-semibold text-ink">
          Racha por meta
        </h2>
        {goals.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-4 text-[15px] text-muted">
            Aún no tienes metas. Crea la primera.
          </p>
        ) : (
          <ul className="space-y-2">
            {goals.map((goal) => {
              const goalStreak = streaks.byGoal[goal.id] ?? { current: 0, best: 0 };
              return (
                <li
                  key={goal.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-border bg-surface px-4 py-3"
                >
                  <span className="text-[17px] text-ink">{goal.title}</span>
                  <span className="inline-flex items-center gap-1.5 text-[15px] font-semibold text-ink">
                    <Flame aria-hidden="true" className="text-accent" size={18} />
                    {goalStreak.current} {goalStreak.current === 1 ? 'día' : 'días'}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      <section aria-labelledby="progreso-metas" className="space-y-3">
        <h2 id="progreso-metas" className="text-[17px] font-semibold text-ink">
          Progreso de cada meta
        </h2>
        {goals.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-4 text-[15px] text-muted">
            Cuando crees metas, aquí verás su avance.
          </p>
        ) : (
          <ul className="space-y-3">
            {goals.map((goal) => {
              const progress = calculateGoalProgress(goal, activities, logs, today);
              return (
                <li
                  key={goal.id}
                  className="rounded-2xl border border-border bg-surface p-4 shadow-soft"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[17px] font-semibold text-ink">{goal.title}</span>
                    <span className="text-[15px] text-muted">
                      {progress.percent}%
                    </span>
                  </div>
                  <div className="mt-2">
                    <ProgressBar value={progress.percent} label={`Progreso de ${goal.title}`} />
                  </div>
                  <p className="mt-1 text-[15px] text-muted">
                    {progress.overdue
                      ? 'Plazo vencido'
                      : `${progress.daysRemaining} ${progress.daysRemaining === 1 ? 'día restante' : 'días restantes'}`}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
