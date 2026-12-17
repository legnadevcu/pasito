import { listDateKeys, weekStartKey } from './dates';
import { matchesRecurrence } from './recurrence';
import type { Activity, ActivityLog, Goal, Settings } from './types';

export interface StreakStats {
  current: number;
  best: number;
}

interface PlannedOccurrence {
  activityId: string;
  originalDate: string;
}

function plannedForDay(
  activities: Activity[],
  logs: ActivityLog[],
  day: string,
): PlannedOccurrence[] {
  const planned: PlannedOccurrence[] = [];
  const seen = new Set<string>();

  for (const activity of activities) {
    if (day < activity.startDate || day > activity.endDate) continue;
    if (!matchesRecurrence(activity.recurrence, activity.startDate, day)) continue;
    const movedAway = logs.some(
      (l) => l.activityId === activity.id && l.date === day && l.status === 'movida',
    );
    if (movedAway) continue;
    const key = `${activity.id}|${day}`;
    if (seen.has(key)) continue;
    seen.add(key);
    planned.push({ activityId: activity.id, originalDate: day });
  }

  for (const log of logs) {
    if (log.status !== 'movida' || !log.movedTo || log.movedTo !== day) continue;
    const activity = activities.find((a) => a.id === log.activityId);
    if (!activity) continue;
    const key = `${activity.id}|${log.date}`;
    if (seen.has(key)) continue;
    seen.add(key);
    planned.push({ activityId: activity.id, originalDate: log.date });
  }

  return planned;
}

function isCompleted(logs: ActivityLog[], activityId: string, day: string): boolean {
  return logs.some(
    (l) =>
      l.activityId === activityId &&
      l.date === day &&
      (l.status === 'hecha' || l.status === 'hecha_corta'),
  );
}

/**
 * Calcula la racha actual y la mejor racha a partir de los logs.
 * Si se pasa `goalId`, considera solo las actividades de esa meta.
 */
export function calculateStreak(
  activities: Activity[],
  logs: ActivityLog[],
  settings: Settings,
  today: string,
  goalId?: string,
): StreakStats {
  const relevant = goalId ? activities.filter((a) => a.goalId === goalId) : activities;
  if (relevant.length === 0) return { current: 0, best: 0 };

  const candidateStarts: string[] = relevant.map((a) => a.startDate);
  for (const log of logs) {
    if (log.status === 'movida') {
      candidateStarts.push(log.date);
      if (log.movedTo) candidateStarts.push(log.movedTo);
    }
  }
  const earliest = candidateStarts.reduce((min, value) => (value < min ? value : min));
  if (earliest > today) return { current: 0, best: 0 };

  let current = 0;
  let best = 0;
  const jokersUsedByWeek = new Map<string, number>();

  for (const day of listDateKeys(earliest, today)) {
    const planned = plannedForDay(relevant, logs, day);
    if (planned.length === 0) continue;

    const completed = planned.some((p) => isCompleted(logs, p.activityId, day));
    if (completed) {
      current += 1;
      if (current > best) best = current;
      continue;
    }

    // El día de hoy todavía está en curso: no rompe ni consume comodín.
    if (day === today) continue;

    const weekKey = weekStartKey(day, settings.weekStartsOn);
    const used = jokersUsedByWeek.get(weekKey) ?? 0;
    if (used < settings.jokerPerWeek) {
      jokersUsedByWeek.set(weekKey, used + 1);
    } else {
      current = 0;
    }
  }

  return { current, best };
}

export interface AllStreaks {
  general: StreakStats;
  byGoal: Record<string, StreakStats>;
}

export function calculateAllStreaks(
  goals: Goal[],
  activities: Activity[],
  logs: ActivityLog[],
  settings: Settings,
  today: string,
): AllStreaks {
  const byGoal: Record<string, StreakStats> = {};
  for (const goal of goals) {
    byGoal[goal.id] = calculateStreak(activities, logs, settings, today, goal.id);
  }
  return {
    general: calculateStreak(activities, logs, settings, today),
    byGoal,
  };
}
