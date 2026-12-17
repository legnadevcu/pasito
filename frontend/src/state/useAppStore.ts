import { create } from 'zustand';
import { repository } from '../data/repository';
import { backupSchema } from '../domain/schemas';
import {
  buildActivitiesFromTemplate,
  getGoalTemplate,
  type TemplateSelection,
} from '../domain/templates';
import {
  DEFAULT_SETTINGS,
  newId,
  type Activity,
  type ActivityLog,
  type BackupData,
  type Goal,
  type Settings,
  type SimpleTask,
} from '../domain/types';

export type NewGoalInput = Omit<Goal, 'id' | 'createdAt' | 'status'> & {
  status?: Goal['status'];
};
export type NewActivityInput = Omit<Activity, 'id' | 'createdAt'>;
export type NewTaskInput = Omit<SimpleTask, 'id' | 'done'>;
export type DoneStatus = 'hecha' | 'hecha_corta' | 'omitida';

interface AppState {
  ready: boolean;
  goals: Goal[];
  activities: Activity[];
  tasks: SimpleTask[];
  logs: ActivityLog[];
  settings: Settings;
  init(): Promise<void>;
  createGoal(input: NewGoalInput, template?: TemplateSelection): Promise<Goal>;
  updateGoal(goal: Goal): Promise<void>;
  archiveGoal(id: string): Promise<void>;
  addActivity(input: NewActivityInput): Promise<Activity>;
  updateActivity(activity: Activity): Promise<void>;
  deleteActivity(id: string): Promise<void>;
  addTask(input: NewTaskInput): Promise<SimpleTask>;
  toggleTask(id: string): Promise<void>;
  setTaskDone(id: string, done: boolean): Promise<void>;
  setOccurrenceStatus(
    activityId: string,
    date: string,
    status: DoneStatus,
    actualMinutes?: number,
  ): Promise<void>;
  moveOccurrence(activityId: string, originalDate: string, toDate: string): Promise<void>;
  updateSettings(patch: Partial<Settings>): Promise<void>;
  exportBackup(): Promise<BackupData>;
  importBackup(raw: unknown): Promise<void>;
  clearAll(): Promise<void>;
}

export const useAppStore = create<AppState>()((set, get) => ({
  ready: false,
  goals: [],
  activities: [],
  tasks: [],
  logs: [],
  settings: { ...DEFAULT_SETTINGS },

  init: async () => {
    const [goals, activities, tasks, logs, settings] = await Promise.all([
      repository.listGoals(),
      repository.listActivities(),
      repository.listTasks(),
      repository.listLogs(),
      repository.getSettings(),
    ]);
    set({ goals, activities, tasks, logs, settings, ready: true });
  },

  createGoal: async (input, templateSelection) => {
    const goal: Goal = {
      ...input,
      status: input.status ?? 'activa',
      id: newId(),
      createdAt: new Date().toISOString(),
    };
    const template = templateSelection
      ? getGoalTemplate(templateSelection.templateId)
      : undefined;
    const templateActivities = template
      ? buildActivitiesFromTemplate(
          template,
          templateSelection?.acceptedActivityKeys ?? [],
          goal,
          goal.createdAt,
        )
      : [];

    await repository.saveGoal(goal);
    await Promise.all(templateActivities.map((activity) => repository.saveActivity(activity)));
    set({
      goals: [...get().goals, goal],
      activities: [...get().activities, ...templateActivities],
    });
    return goal;
  },

  updateGoal: async (goal) => {
    await repository.saveGoal(goal);
    set({ goals: get().goals.map((g) => (g.id === goal.id ? goal : g)) });
  },

  archiveGoal: async (id) => {
    const goal = get().goals.find((g) => g.id === id);
    if (!goal) return;
    await get().updateGoal({ ...goal, status: 'archivada' });
  },

  addActivity: async (input) => {
    const activity: Activity = {
      ...input,
      id: newId(),
      createdAt: new Date().toISOString(),
    };
    await repository.saveActivity(activity);
    set({ activities: [...get().activities, activity] });
    return activity;
  },

  updateActivity: async (activity) => {
    await repository.saveActivity(activity);
    set({ activities: get().activities.map((a) => (a.id === activity.id ? activity : a)) });
  },

  deleteActivity: async (id) => {
    await repository.deleteActivity(id);
    set({
      activities: get().activities.filter((a) => a.id !== id),
      logs: get().logs.filter((l) => l.activityId !== id),
    });
  },

  addTask: async (input) => {
    const task: SimpleTask = { ...input, id: newId(), done: false };
    await repository.saveTask(task);
    set({ tasks: [...get().tasks, task] });
    return task;
  },

  setTaskDone: async (id, done) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    const updated = { ...task, done };
    await repository.saveTask(updated);
    set({ tasks: get().tasks.map((t) => (t.id === id ? updated : t)) });
  },

  toggleTask: async (id) => {
    const task = get().tasks.find((t) => t.id === id);
    if (!task) return;
    await get().setTaskDone(id, !task.done);
  },

  setOccurrenceStatus: async (activityId, date, status, actualMinutes) => {
    const existing = get().logs.find((l) => l.activityId === activityId && l.date === date);
    const log: ActivityLog = {
      id: existing?.id ?? newId(),
      activityId,
      date,
      status,
      ...(actualMinutes !== undefined ? { actualMinutes } : {}),
    };
    await repository.saveLog(log);
    set({
      logs: existing
        ? get().logs.map((l) => (l.id === log.id ? log : l))
        : [...get().logs, log],
    });
  },

  moveOccurrence: async (activityId, originalDate, toDate) => {
    const existing = get().logs.find(
      (l) => l.activityId === activityId && l.date === originalDate,
    );
    const log: ActivityLog = existing
      ? { ...existing, status: 'movida', movedTo: toDate, actualMinutes: undefined }
      : {
          id: newId(),
          activityId,
          date: originalDate,
          status: 'movida',
          movedTo: toDate,
        };
    await repository.saveLog(log);
    set({
      logs: existing
        ? get().logs.map((l) => (l.id === log.id ? log : l))
        : [...get().logs, log],
    });
  },

  updateSettings: async (patch) => {
    const settings = { ...get().settings, ...patch };
    await repository.saveSettings(settings);
    set({ settings });
  },

  exportBackup: async () => repository.exportAll(),

  importBackup: async (raw) => {
    const parsed = backupSchema.parse(raw);
    await repository.importAll(parsed);
    await get().init();
  },

  clearAll: async () => {
    await repository.clearAll();
    set({
      goals: [],
      activities: [],
      tasks: [],
      logs: [],
      settings: { ...DEFAULT_SETTINGS },
    });
  },
}));
