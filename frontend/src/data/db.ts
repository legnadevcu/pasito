import Dexie, { type Table } from 'dexie';
import type { Activity, ActivityLog, Goal, Settings, SimpleTask } from '../domain/types';

export type SettingsRow = Settings & { id: string };

export class PasitoDB extends Dexie {
  goals!: Table<Goal, string>;
  activities!: Table<Activity, string>;
  simpleTasks!: Table<SimpleTask, string>;
  activityLogs!: Table<ActivityLog, string>;
  settings!: Table<SettingsRow, string>;

  constructor() {
    super('pasito');
    this.version(1).stores({
      goals: 'id, status, deadline',
      activities: 'id, goalId, startDate, endDate',
      simpleTasks: 'id, date, done',
      activityLogs: 'id, activityId, date, status',
      settings: 'id',
    });
  }
}

export const db = new PasitoDB();
