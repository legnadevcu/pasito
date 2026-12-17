import { describe, expect, it } from 'vitest';
import { backupSchema } from './schemas';

const validBackup = {
  version: 1,
  exportedAt: '2026-12-17T10:00:00.000Z',
  goals: [],
  activities: [],
  simpleTasks: [],
  activityLogs: [],
  settings: {
    jokerPerWeek: 1,
    weekStartsOn: 1,
    pomodoroWorkMin: 25,
    pomodoroBreakMin: 5,
    notificationsEnabled: false,
  },
};

describe('esquemas de copia de seguridad', () => {
  it('acepta una copia válida', () => {
    expect(backupSchema.safeParse(validBackup).success).toBe(true);
  });

  it('rechaza versión incorrecta o fecha mal formada', () => {
    expect(backupSchema.safeParse({ ...validBackup, version: 2 }).success).toBe(false);
    expect(
      backupSchema.safeParse({
        ...validBackup,
        simpleTasks: [{ id: 't1', title: 'Tarea', date: '17/12/2026', done: false }],
      }).success,
    ).toBe(false);
  });
});
