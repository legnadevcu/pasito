import { describe, expect, it } from 'vitest';
import {
  activityOccursOn,
  buildOccurrences,
  getOccurrenceStatus,
  getOccurrencesForDate,
  getPendingOccurrences,
} from './recurrence';
import type { Activity, ActivityLog, Recurrence } from './types';

function makeActivity(id: string, recurrence: Recurrence, startDate: string, endDate: string): Activity {
  return {
    id,
    goalId: 'goal-1',
    title: 'Actividad',
    durationMin: 30,
    recurrence,
    startDate,
    endDate,
    createdAt: '2026-12-01T00:00:00.000Z',
  };
}

function makeLog(id: string, activityId: string, date: string, extra: Partial<ActivityLog> = {}): ActivityLog {
  return { id, activityId, date, status: 'hecha', ...extra };
}

describe('recurrencias y ocurrencias', () => {
  it('recurrencia diaria ocurre todos los días del rango', () => {
    const activity = makeActivity('a1', { type: 'diaria' }, '2026-12-14', '2026-12-16');
    expect(activityOccursOn(activity, '2026-12-14')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-15')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-16')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-13')).toBe(false);
    expect(activityOccursOn(activity, '2026-12-17')).toBe(false);
  });

  it('recurrencia por días de semana respeta 0=domingo ... 6=sábado', () => {
    const activity = makeActivity(
      'a1',
      { type: 'dias_semana', days: [1, 3] },
      '2026-12-14',
      '2026-12-20',
    );
    // 2026-12-14 lunes, 15 martes, 16 miércoles
    expect(activityOccursOn(activity, '2026-12-14')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-15')).toBe(false);
    expect(activityOccursOn(activity, '2026-12-16')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-17')).toBe(false);
  });

  it('recurrencia cada N días cuenta desde startDate', () => {
    const activity = makeActivity('a1', { type: 'cada_n_dias', every: 2 }, '2026-12-14', '2026-12-18');
    expect(activityOccursOn(activity, '2026-12-14')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-15')).toBe(false);
    expect(activityOccursOn(activity, '2026-12-16')).toBe(true);
    expect(activityOccursOn(activity, '2026-12-18')).toBe(true);
  });

  it('una actividad movida desaparece del día original y aparece en movedTo', () => {
    const activity = makeActivity('a1', { type: 'diaria' }, '2026-12-14', '2026-12-15');
    const logs = [makeLog('l1', 'a1', '2026-12-14', { status: 'movida', movedTo: '2026-12-16' })];
    const occurrences = buildOccurrences([activity], logs, '2026-12-14', '2026-12-16');
    expect(occurrences.map((o) => o.date)).toEqual(['2026-12-15', '2026-12-16']);
    expect(occurrences.find((o) => o.date === '2026-12-16')).toMatchObject({
      originalDate: '2026-12-14',
      moved: true,
    });
  });

  it('calcula estados hecha, hecha_corta, omitida, pendiente y programada', () => {
    const base = {
      activityId: 'a1',
      goalId: 'goal-1',
      date: '2026-12-14',
      originalDate: '2026-12-14',
      moved: false,
    };
    expect(getOccurrenceStatus(base, [makeLog('l1', 'a1', '2026-12-14', { status: 'hecha' })], '2026-12-14')).toBe('hecha');
    expect(getOccurrenceStatus(base, [makeLog('l1', 'a1', '2026-12-14', { status: 'hecha_corta' })], '2026-12-14')).toBe('hecha_corta');
    expect(getOccurrenceStatus(base, [makeLog('l1', 'a1', '2026-12-14', { status: 'omitida' })], '2026-12-14')).toBe('omitida');
    expect(getOccurrenceStatus(base, [], '2026-12-14')).toBe('pendiente');
    expect(getOccurrenceStatus(base, [], '2026-12-15')).toBe('pendiente');
    expect(getOccurrenceStatus(base, [], '2026-12-13')).toBe('programada');
  });

  it('lista pendientes de días anteriores sin incluir hoy', () => {
    const activity = makeActivity('a1', { type: 'diaria' }, '2026-12-14', '2026-12-31');
    const logs = [makeLog('l1', 'a1', '2026-12-15', { status: 'hecha' })];
    const pending = getPendingOccurrences([activity], logs, '2026-12-17');
    expect(pending.map((o) => o.date)).toEqual(['2026-12-14', '2026-12-16']);
  });

  it('las ocurrencias de un día incluyen actividades movidas hacia ese día', () => {
    const activity = makeActivity('a1', { type: 'diaria' }, '2026-12-14', '2026-12-14');
    const logs = [makeLog('l1', 'a1', '2026-12-14', { status: 'movida', movedTo: '2026-12-17' })];
    const day = getOccurrencesForDate([activity], logs, '2026-12-17');
    expect(day).toHaveLength(1);
    expect(day[0].originalDate).toBe('2026-12-14');
  });
});
