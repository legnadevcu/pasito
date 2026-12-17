import { DEFAULT_SETTINGS, type Activity, type ActivityLog, type BackupData, type Goal, type Settings, type SimpleTask } from '../domain/types';
import type { DataRepository } from './DataRepository';
import { db, type SettingsRow } from './db';

const SETTINGS_ID = 'app';

export class LocalRepository implements DataRepository {
  async listGoals(): Promise<Goal[]> {
    return db.goals.toArray();
  }

  async saveGoal(goal: Goal): Promise<void> {
    await db.goals.put(goal);
  }

  async deleteGoal(id: string): Promise<void> {
    await db.transaction('rw', db.goals, db.activities, db.activityLogs, async () => {
      const activities = await db.activities.where('goalId').equals(id).toArray();
      const activityIds = activities.map((a) => a.id);
      if (activityIds.length > 0) {
        await db.activityLogs.where('activityId').anyOf(activityIds).delete();
        await db.activities.bulkDelete(activityIds);
      }
      await db.goals.delete(id);
    });
  }

  async listActivities(): Promise<Activity[]> {
    return db.activities.toArray();
  }

  async saveActivity(activity: Activity): Promise<void> {
    await db.activities.put(activity);
  }

  async deleteActivity(id: string): Promise<void> {
    await db.transaction('rw', db.activities, db.activityLogs, async () => {
      await db.activityLogs.where('activityId').equals(id).delete();
      await db.activities.delete(id);
    });
  }

  async listTasks(): Promise<SimpleTask[]> {
    return db.simpleTasks.toArray();
  }

  async listTasksByDateRange(start: string, end: string): Promise<SimpleTask[]> {
    return db.simpleTasks.where('date').between(start, end, true, true).toArray();
  }

  async saveTask(task: SimpleTask): Promise<void> {
    await db.simpleTasks.put(task);
  }

  async deleteTask(id: string): Promise<void> {
    await db.simpleTasks.delete(id);
  }

  async listLogs(): Promise<ActivityLog[]> {
    return db.activityLogs.toArray();
  }

  async listLogsByDateRange(start: string, end: string): Promise<ActivityLog[]> {
    return db.activityLogs.where('date').between(start, end, true, true).toArray();
  }

  async saveLog(log: ActivityLog): Promise<void> {
    await db.activityLogs.put(log);
  }

  async getSettings(): Promise<Settings> {
    const row = await db.settings.get(SETTINGS_ID);
    if (!row) return { ...DEFAULT_SETTINGS };
    const { id: _id, ...settings } = row;
    return { ...DEFAULT_SETTINGS, ...settings };
  }

  async saveSettings(settings: Settings): Promise<void> {
    const row: SettingsRow = { id: SETTINGS_ID, ...settings };
    await db.settings.put(row);
  }

  async exportAll(): Promise<BackupData> {
    const [goals, activities, simpleTasks, activityLogs, settings] = await Promise.all([
      this.listGoals(),
      this.listActivities(),
      this.listTasks(),
      this.listLogs(),
      this.getSettings(),
    ]);
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      goals,
      activities,
      simpleTasks,
      activityLogs,
      settings,
    };
  }

  async importAll(data: BackupData): Promise<void> {
    await db.transaction(
      'rw',
      [db.goals, db.activities, db.simpleTasks, db.activityLogs, db.settings],
      async () => {
        await Promise.all([
          db.goals.clear(),
          db.activities.clear(),
          db.simpleTasks.clear(),
          db.activityLogs.clear(),
          db.settings.clear(),
        ]);
        if (data.goals.length > 0) await db.goals.bulkAdd(data.goals);
        if (data.activities.length > 0) await db.activities.bulkAdd(data.activities);
        if (data.simpleTasks.length > 0) await db.simpleTasks.bulkAdd(data.simpleTasks);
        if (data.activityLogs.length > 0) await db.activityLogs.bulkAdd(data.activityLogs);
        await db.settings.put({ id: SETTINGS_ID, ...data.settings });
      },
    );
  }

  async clearAll(): Promise<void> {
    await db.transaction(
      'rw',
      [db.goals, db.activities, db.simpleTasks, db.activityLogs, db.settings],
      async () => {
        await Promise.all([
          db.goals.clear(),
          db.activities.clear(),
          db.simpleTasks.clear(),
          db.activityLogs.clear(),
          db.settings.clear(),
        ]);
      },
    );
  }
}
