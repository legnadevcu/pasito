import { useMemo, useState, type FormEvent } from 'react';
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import {
  addDaysKey,
  displayDate,
  displayShortDate,
  displayWeekday,
  getMonthCalendarDays,
  listDateKeys,
  shiftMonthKey,
  todayKey,
  weekStartKey,
} from '../../domain/dates';
import {
  buildOccurrences,
  getOccurrenceStatus,
  getOccurrencesForDate,
  type OccurrenceStatus,
} from '../../domain/recurrence';
import { RELEVANCE_COLORS, type Goal } from '../../domain/types';
import { useAppStore } from '../../state/useAppStore';

type CalendarView = 'day' | 'week' | 'month';

const WEEKDAY_LABELS: Record<0 | 1, string[]> = {
  1: ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'],
  0: ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'],
};

function statusLabel(status: OccurrenceStatus): string {
  switch (status) {
    case 'hecha':
      return 'Hecha';
    case 'hecha_corta':
      return 'Versión corta';
    case 'movida':
      return 'Movida';
    case 'omitida':
      return 'Omitida';
    case 'pendiente':
      return 'Pendiente';
    case 'programada':
      return 'Programada';
  }
}

function DayDetail({ date }: { date: string }) {
  const { goals, activities, tasks, logs, addTask, toggleTask } = useAppStore();
  const today = todayKey();
  const occurrences = getOccurrencesForDate(activities, logs, date);
  const dayTasks = tasks.filter((task) => task.date === date);
  const goalsById = new Map<string, Goal>(goals.map((goal) => [goal.id, goal]));
  const activitiesById = new Map(activities.map((activity) => [activity.id, activity]));

  const [title, setTitle] = useState('');
  const [duration, setDuration] = useState('');
  const [timeOfDay, setTimeOfDay] = useState('');

  const submitTask = async (event: FormEvent) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    const durationValue = Number(duration);
    await addTask({
      title: cleanTitle,
      date,
      ...(duration.trim() && Number.isFinite(durationValue) && durationValue > 0
        ? { durationMin: Math.round(durationValue) }
        : {}),
      ...(timeOfDay ? { timeOfDay } : {}),
    });
    setTitle('');
    setDuration('');
    setTimeOfDay('');
  };

  return (
    <section aria-label={`Detalle de ${displayWeekday(date)}`} className="space-y-4">
      <h2 className="text-[17px] font-semibold text-ink">{displayWeekday(date)}</h2>

      <div>
        <h3 className="mb-2 text-[15px] font-semibold text-muted">Actividades</h3>
        {occurrences.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-border bg-surface p-3 text-[15px] text-muted">
            No hay actividades para este día.
          </p>
        ) : (
          <ul className="space-y-2">
            {occurrences.map((occ) => {
              const activity = activitiesById.get(occ.activityId);
              if (!activity) return null;
              const goal = goalsById.get(occ.goalId);
              const status = getOccurrenceStatus(occ, logs, today);
              return (
                <li
                  key={`${occ.activityId}|${occ.date}|${occ.originalDate}`}
                  className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-3"
                >
                  <span
                    aria-hidden="true"
                    className="mt-1.5 h-3 w-3 shrink-0 rounded-full"
                    style={{
                      backgroundColor: goal ? RELEVANCE_COLORS[goal.relevance] : '#E8E2D9',
                    }}
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-[17px] text-ink">{activity.title}</p>
                    <p className="text-[15px] text-muted">
                      {goal ? goal.title : 'Meta'} · {activity.durationMin} min
                      {activity.timeOfDay ? ` · ${activity.timeOfDay}` : ''}
                      {occ.moved ? ` · Movida desde ${displayShortDate(occ.originalDate)}` : ''}
                    </p>
                  </div>
                  <span className="rounded-full bg-primary-light px-2 py-1 text-[13px] font-semibold text-primary-dark">
                    {statusLabel(status)}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-[15px] font-semibold text-muted">Tareas secundarias</h3>
        {dayTasks.length === 0 ? (
          <p className="text-[15px] text-muted">No hay tareas para este día.</p>
        ) : (
          <ul className="space-y-2">
            {dayTasks.map((task) => (
              <li
                key={task.id}
                className="flex min-h-[44px] items-center gap-3 rounded-2xl border border-border bg-surface px-3 py-2"
              >
                <label className="flex flex-1 cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={task.done}
                    onChange={() => void toggleTask(task.id)}
                    className="h-5 w-5 accent-primary-dark"
                  />
                  <span className={task.done ? 'text-muted line-through' : 'text-ink'}>
                    {task.title}
                  </span>
                </label>
                <span className="text-[15px] text-muted">
                  {task.durationMin ? `${task.durationMin} min` : ''}
                  {task.durationMin && task.timeOfDay ? ' · ' : ''}
                  {task.timeOfDay ?? ''}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={(event) => void submitTask(event)} className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
        <h3 className="mb-3 flex items-center gap-2 text-[17px] font-semibold text-ink">
          <Plus aria-hidden="true" size={18} />
          Añadir tarea secundaria
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-[15px] text-muted sm:col-span-2">
            Título
            <input
              type="text"
              required
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
          <label className="text-[15px] text-muted">
            Duración (min, opcional)
            <input
              type="number"
              min={1}
              value={duration}
              onChange={(event) => setDuration(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
          <label className="text-[15px] text-muted">
            Hora (opcional)
            <input
              type="time"
              value={timeOfDay}
              onChange={(event) => setTimeOfDay(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
        </div>
        <button
          type="submit"
          className="mt-3 inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          Añadir tarea
        </button>
      </form>
    </section>
  );
}

export function Calendar() {
  const { goals, activities, logs, settings } = useAppStore();
  const today = todayKey();
  const [view, setView] = useState<CalendarView>('month');
  const [selectedDate, setSelectedDate] = useState(today);

  const goalsById = useMemo(() => new Map(goals.map((goal) => [goal.id, goal])), [goals]);
  const weekDaysLabels = WEEKDAY_LABELS[settings.weekStartsOn];

  const monthDays = getMonthCalendarDays(selectedDate, settings.weekStartsOn);
  const monthOccurrences = useMemo(() => {
    if (monthDays.length === 0) return [];
    return buildOccurrences(activities, logs, monthDays[0], monthDays[monthDays.length - 1]);
  }, [activities, logs, monthDays]);

  const colorsByDay = new Map<string, string[]>();
  for (const occ of monthOccurrences) {
    const goal = goalsById.get(occ.goalId);
    if (!goal) continue;
    const color = RELEVANCE_COLORS[goal.relevance];
    const list = colorsByDay.get(occ.date) ?? [];
    if (!list.includes(color)) list.push(color);
    colorsByDay.set(occ.date, list);
  }

  const weekStart = weekStartKey(selectedDate, settings.weekStartsOn);
  const weekDays = listDateKeys(weekStart, addDaysKey(weekStart, 6));

  const goPrev = () => {
    if (view === 'month') setSelectedDate(shiftMonthKey(selectedDate, -1));
    else if (view === 'week') setSelectedDate(addDaysKey(selectedDate, -7));
    else setSelectedDate(addDaysKey(selectedDate, -1));
  };
  const goNext = () => {
    if (view === 'month') setSelectedDate(shiftMonthKey(selectedDate, 1));
    else if (view === 'week') setSelectedDate(addDaysKey(selectedDate, 7));
    else setSelectedDate(addDaysKey(selectedDate, 1));
  };
  const goToday = () => setSelectedDate(today);

  const title =
    view === 'month'
      ? displayDate(selectedDate, 'MMMM yyyy')
      : view === 'week'
        ? `${displayShortDate(weekStart)} – ${displayShortDate(addDaysKey(weekStart, 6))}`
        : displayWeekday(selectedDate);

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-[28px] font-bold text-ink md:text-[32px]">
          <CalendarDays aria-hidden="true" className="text-primary-dark" />
          Calendario
        </h1>
        <div className="flex flex-wrap gap-1 rounded-full border border-border bg-surface p-1" role="group" aria-label="Vista del calendario">
          {(['day', 'week', 'month'] as CalendarView[]).map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={view === option}
              onClick={() => setView(option)}
              className={`min-h-[44px] rounded-full px-4 text-[15px] font-semibold transition-colors ${
                view === option ? 'bg-primary-light text-primary-dark' : 'text-muted hover:text-ink'
              }`}
            >
              {option === 'day' ? 'Día' : option === 'week' ? 'Semana' : 'Mes'}
            </button>
          ))}
        </div>
      </header>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          aria-label="Anterior"
          onClick={goPrev}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-surface text-ink"
        >
          <ChevronLeft aria-hidden="true" />
        </button>
        <div className="flex items-center gap-3">
          <h2 className="text-center text-[17px] font-semibold capitalize text-ink">{title}</h2>
          <button
            type="button"
            onClick={goToday}
            className="min-h-[44px] rounded-full border border-border bg-surface px-3 text-[15px] font-semibold text-ink"
          >
            Hoy
          </button>
        </div>
        <button
          type="button"
          aria-label="Siguiente"
          onClick={goNext}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-border bg-surface text-ink"
        >
          <ChevronRight aria-hidden="true" />
        </button>
      </div>

      {view === 'month' ? (
        <div className="rounded-2xl border border-border bg-surface p-3 shadow-soft">
          <div className="grid grid-cols-7 gap-1 text-center text-[13px] font-semibold text-muted">
            {weekDaysLabels.map((label) => (
              <div key={label} className="py-1">
                {label}
              </div>
            ))}
          </div>
          <div className="mt-1 grid grid-cols-7 gap-1">
            {monthDays.map((day) => {
              const inMonth = day.slice(0, 7) === selectedDate.slice(0, 7);
              const colors = colorsByDay.get(day) ?? [];
              const isSelected = day === selectedDate;
              const isToday = day === today;
              return (
                <button
                  key={day}
                  type="button"
                  aria-label={`${displayWeekday(day)}${colors.length > 0 ? `, ${colors.length} actividades` : ''}`}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDate(day)}
                  className={`flex min-h-[52px] flex-col items-center justify-start rounded-xl p-1 text-[15px] transition-colors ${
                    isSelected
                      ? 'bg-primary-light font-semibold text-primary-dark'
                      : inMonth
                        ? 'text-ink hover:bg-primary-light/50'
                        : 'text-muted/50 hover:bg-primary-light/30'
                  }`}
                >
                  <span
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${
                      isToday ? 'border border-primary-dark font-semibold' : ''
                    }`}
                  >
                    {Number(day.slice(8, 10))}
                  </span>
                  <span className="mt-1 flex flex-wrap justify-center gap-0.5">
                    {colors.slice(0, 4).map((color) => (
                      <span
                        key={color}
                        aria-hidden="true"
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : null}

      {view === 'week' ? (
        <div className="space-y-2">
          {weekDays.map((day) => {
            const dayOcc = getOccurrencesForDate(activities, logs, day);
            const isSelected = day === selectedDate;
            return (
              <button
                key={day}
                type="button"
                aria-pressed={isSelected}
                onClick={() => setSelectedDate(day)}
                className={`w-full rounded-2xl border px-4 py-3 text-left transition-colors ${
                  isSelected
                    ? 'border-primary-dark bg-primary-light'
                    : 'border-border bg-surface hover:bg-primary-light/40'
                }`}
              >
                <p className="text-[15px] font-semibold capitalize text-ink">{displayWeekday(day)}</p>
                <p className="text-[15px] text-muted">
                  {dayOcc.length === 0 ? 'Sin actividades' : `${dayOcc.length} actividades`}
                </p>
                {dayOcc.length > 0 ? (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {dayOcc.map((occ) => {
                      const activity = activities.find((a) => a.id === occ.activityId);
                      const goal = goalsById.get(occ.goalId);
                      if (!activity) return null;
                      return (
                        <span
                          key={`${occ.activityId}|${occ.date}|${occ.originalDate}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-surface px-2 py-1 text-[13px] text-ink"
                        >
                          <span
                            aria-hidden="true"
                            className="h-2 w-2 rounded-full"
                            style={{
                              backgroundColor: goal
                                ? RELEVANCE_COLORS[goal.relevance]
                                : '#E8E2D9',
                            }}
                          />
                          {activity.title}
                        </span>
                      );
                    })}
                  </div>
                ) : null}
              </button>
            );
          })}
        </div>
      ) : null}

      {view === 'month' ? (
        <div className="rounded-2xl border border-border bg-surface p-4 shadow-soft">
          <p className="mb-2 text-[15px] text-muted">Días del mes</p>
          <div className="flex flex-wrap gap-3 text-[15px]">
            {(['alta', 'media', 'baja'] as const).map((relevance) => (
              <span key={relevance} className="inline-flex items-center gap-1.5">
                <span
                  aria-hidden="true"
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: RELEVANCE_COLORS[relevance] }}
                />
                Relevancia {relevance}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      <DayDetail date={selectedDate} />
    </div>
  );
}
