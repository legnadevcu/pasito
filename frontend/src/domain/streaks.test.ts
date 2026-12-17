import { describe, expect, it } from 'vitest';
import { calculateAllStreaks, calculateStreak } from './streaks';
import type { Activity, ActivityLog, Goal, Settings } from './types';

const settings: Settings = {
  jokerPerWeek: 1,
  weekStartsOn: 1,
  pomodoroWorkMin: 25,
  pomodoroBreakMin: 5,
  notificationsEnabled: false,
};

function makeActivity(
  id: string,
  startDate: string,
  endDate: string,
  goalId = 'goal-1',
): Activity {
  return {
    id,
    goalId,
    title: 'Actividad',
    durationMin: 20,
    recurrence: { type: 'diaria' },
    startDate,
    endDate,
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}

function done(id: string, activityId: string, date: string): ActivityLog {
  return { id, activityId, date, status: 'hecha' };
}

function goal(id: string): Goal {
  return {
    id,
    title: 'Meta',
    relevance: 'media',
    startDate: '2026-12-01',
    deadline: '2026-12-31',
    status: 'activa',
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}

describe('rachas', () => {
  it('cuenta días con al menos una actividad completada', () => {
    const activity = makeActivity('a1', '2026-12-14', '2026-12-31');
    const logs = [
      done('l1', 'a1', '2026-12-14'),
      { id: 'l2', activityId: 'a1', date: '2026-12-15', status: 'hecha_corta' as const },
      done('l3', 'a1', '2026-12-16'),
    ];
    expect(calculateStreak([activity], logs, settings, '2026-12-17')).toEqual({ current: 3, best: 3 });
  });

  it('un día sin actividades planificadas no suma ni rompe la racha', () => {
    const activity = makeActivity('a1', '2026-12-15', '2026-12-16');
    const logs = [done('l1', 'a1', '2026-12-15'), done('l2', 'a1', '2026-12-16')];
    expect(calculateStreak([activity], logs, settings, '2026-12-18')).toEqual({ current: 2, best: 2 });
  });

  it('usa un día comodín cuando falta un día planificado y queda comodín en la semana', () => {
    const activity = makeActivity('a1', '2026-12-14', '2026-12-17');
    const logs = [
      done('l1', 'a1', '2026-12-14'),
      done('l2', 'a1', '2026-12-16'),
      done('l3', 'a1', '2026-12-17'),
    ];
    expect(calculateStreak([activity], logs, settings, '2026-12-18')).toEqual({ current: 3, best: 3 });
  });

  it('sin comodín disponible la racha vuelve a 0 al día siguiente', () => {
    const activity = makeActivity('a1', '2026-12-14', '2026-12-17');
    const logs = [
      done('l1', 'a1', '2026-12-14'),
      done('l2', 'a1', '2026-12-16'),
      done('l3', 'a1', '2026-12-17'),
    ];
    expect(
      calculateStreak([activity], logs, { ...settings, jokerPerWeek: 0 }, '2026-12-18'),
    ).toEqual({ current: 2, best: 2 });
  });

  it('un segundo día fallido en la misma semana rompe la racha aunque haya comodín', () => {
    const activity = makeActivity('a1', '2026-12-14', '2026-12-17');
    const logs = [done('l1', 'a1', '2026-12-14'), done('l2', 'a1', '2026-12-17')];
    // falla 15 (usa comodín) y 16 (sin comodín) -> racha 0; 17 vuelve a 1
    expect(calculateStreak([activity], logs, settings, '2026-12-18')).toEqual({ current: 1, best: 1 });
  });

  it('reinicia los comodines al cambiar de semana', () => {
    const activity = makeActivity('a1', '2026-12-14', '2026-12-21');
    const logs = [
      done('l1', 'a1', '2026-12-14'),
      done('l2', 'a1', '2026-12-16'),
      done('l3', 'a1', '2026-12-17'),
      done('l4', 'a1', '2026-12-18'),
      done('l5', 'a1', '2026-12-19'),
      done('l6', 'a1', '2026-12-20'),
    ];
    // falta 15 (semana 1, comodín) y 21 (semana 2, comodín nuevo)
    expect(calculateStreak([activity], logs, settings, '2026-12-22')).toEqual({ current: 6, best: 6 });
  });

  it('las actividades movidas cuentan en su día destino y no rompen en el día original', () => {
    const activity = makeActivity('a1', '2026-12-14', '2026-12-15');
    const logs: ActivityLog[] = [
      { id: 'l1', activityId: 'a1', date: '2026-12-14', status: 'movida', movedTo: '2026-12-16' },
      done('l2', 'a1', '2026-12-15'),
      done('l3', 'a1', '2026-12-16'),
    ];
    expect(calculateStreak([activity], logs, settings, '2026-12-17')).toEqual({ current: 2, best: 2 });
  });

  it('atraviesa cambio de mes y de año', () => {
    const activity = makeActivity('a1', '2026-12-30', '2027-01-02');
    const logs = [
      done('l1', 'a1', '2026-12-30'),
      done('l2', 'a1', '2026-12-31'),
      done('l3', 'a1', '2027-01-01'),
      done('l4', 'a1', '2027-01-02'),
    ];
    expect(calculateStreak([activity], logs, settings, '2027-01-03')).toEqual({ current: 4, best: 4 });
  });

  it('calcula racha general y por meta por separado', () => {
    const a1 = makeActivity('a1', '2026-12-14', '2026-12-14', 'g1');
    const a2 = makeActivity('a2', '2026-12-15', '2026-12-15', 'g2');
    const logs = [done('l1', 'a1', '2026-12-14'), done('l2', 'a2', '2026-12-15')];
    const result = calculateAllStreaks(
      [goal('g1'), goal('g2')],
      [a1, a2],
      logs,
      settings,
      '2026-12-16',
    );
    expect(result.general).toEqual({ current: 2, best: 2 });
    expect(result.byGoal.g1).toEqual({ current: 1, best: 1 });
    expect(result.byGoal.g2).toEqual({ current: 1, best: 1 });
  });
});
