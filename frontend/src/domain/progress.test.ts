import { describe, expect, it } from 'vitest';
import { calculateGoalProgress, countOccurrencesBetween } from './progress';
import type { Activity, ActivityLog, Goal } from './types';

const goal: Goal = {
  id: 'g1',
  title: 'Meta',
  relevance: 'alta',
  startDate: '2026-12-14',
  deadline: '2026-12-17',
  status: 'activa',
  createdAt: '2026-12-01T00:00:00.000Z',
};

function activity(overrides: Partial<Activity> = {}): Activity {
  return {
    id: 'a1',
    goalId: 'g1',
    title: 'Actividad',
    durationMin: 30,
    recurrence: { type: 'diaria' },
    startDate: '2026-12-14',
    endDate: '2026-12-17',
    createdAt: '2026-12-01T00:00:00.000Z',
    ...overrides,
  };
}

describe('progreso de meta', () => {
  it('calcula porcentaje, completadas, total y días restantes', () => {
    const logs: ActivityLog[] = [
      { id: 'l1', activityId: 'a1', date: '2026-12-14', status: 'hecha' },
      { id: 'l2', activityId: 'a1', date: '2026-12-15', status: 'hecha_corta' },
      { id: 'l3', activityId: 'a1', date: '2026-12-16', status: 'omitida' },
    ];
    expect(calculateGoalProgress(goal, [activity()], logs, '2026-12-15')).toEqual({
      total: 4,
      completed: 2,
      percent: 50,
      daysRemaining: 2,
      overdue: false,
    });
  });

  it('respeta el rango de la actividad dentro del rango de la meta', () => {
    const narrow = activity({ endDate: '2026-12-16' });
    expect(countOccurrencesBetween(narrow, '2026-12-14', '2026-12-17')).toBe(3);
    const progress = calculateGoalProgress(goal, [narrow], [], '2026-12-14');
    expect(progress.total).toBe(3);
    expect(progress.percent).toBe(0);
  });

  it('marca vencida cuando pasó la fecha límite', () => {
    const progress = calculateGoalProgress(goal, [activity()], [], '2026-12-20');
    expect(progress.daysRemaining).toBe(0);
    expect(progress.overdue).toBe(true);
  });
});
