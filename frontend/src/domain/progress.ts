import { differenceInCalendarDays } from 'date-fns';
import { fromDateKey, listDateKeys } from './dates';
import { matchesRecurrence } from './recurrence';
import type { Activity, ActivityLog, Goal } from './types';

export interface GoalProgress {
  total: number;
  completed: number;
  percent: number;
  daysRemaining: number;
  overdue: boolean;
}

export function countOccurrencesBetween(
  activity: Activity,
  startKey: string,
  endKey: string,
): number {
  const from = startKey > activity.startDate ? startKey : activity.startDate;
  const to = endKey < activity.endDate ? endKey : activity.endDate;
  if (from > to) return 0;
  return listDateKeys(from, to).filter((day) =>
    matchesRecurrence(activity.recurrence, activity.startDate, day),
  ).length;
}

/**
 * Progreso de una meta: ocurrencias completadas (hecha o hecha_corta) divididas
 * por el total de ocurrencias planificadas desde startDate hasta deadline.
 */
export function calculateGoalProgress(
  goal: Goal,
  activities: Activity[],
  logs: ActivityLog[],
  today: string,
): GoalProgress {
  const goalActivities = activities.filter((a) => a.goalId === goal.id);
  let total = 0;
  let completed = 0;

  for (const activity of goalActivities) {
    const from = goal.startDate > activity.startDate ? goal.startDate : activity.startDate;
    const to = goal.deadline < activity.endDate ? goal.deadline : activity.endDate;
    if (from > to) continue;
    for (const day of listDateKeys(from, to)) {
      if (!matchesRecurrence(activity.recurrence, activity.startDate, day)) continue;
      total += 1;
      const done = logs.some(
        (l) =>
          l.activityId === activity.id &&
          l.date === day &&
          (l.status === 'hecha' || l.status === 'hecha_corta'),
      );
      if (done) completed += 1;
    }
  }

  const daysLeft = differenceInCalendarDays(fromDateKey(goal.deadline), fromDateKey(today));
  return {
    total,
    completed,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
    daysRemaining: Math.max(0, daysLeft),
    overdue: daysLeft < 0,
  };
}
