import type {
  Activity,
  ActivityLog,
  BackupData,
  Goal,
  Settings,
  SimpleTask,
} from '../domain/types';

/**
 * Interfaz de acceso a datos. En la Etapa 1 la implementa LocalRepository (Dexie).
 * En la Etapa 3 se añadirá RemoteRepository sin cambiar las pantallas.
 */
export interface DataRepository {
  listGoals(): Promise<Goal[]>;
  saveGoal(goal: Goal): Promise<void>;
  deleteGoal(id: string): Promise<void>;

  listActivities(): Promise<Activity[]>;
  saveActivity(activity: Activity): Promise<void>;
  deleteActivity(id: string): Promise<void>;

  listTasks(): Promise<SimpleTask[]>;
  listTasksByDateRange(start: string, end: string): Promise<SimpleTask[]>;
  saveTask(task: SimpleTask): Promise<void>;
  deleteTask(id: string): Promise<void>;

  listLogs(): Promise<ActivityLog[]>;
  listLogsByDateRange(start: string, end: string): Promise<ActivityLog[]>;
  saveLog(log: ActivityLog): Promise<void>;

  getSettings(): Promise<Settings>;
  saveSettings(settings: Settings): Promise<void>;

  exportAll(): Promise<BackupData>;
  importAll(data: BackupData): Promise<void>;
  clearAll(): Promise<void>;
}
