export type Relevance = 'alta' | 'media' | 'baja';

export type GoalStatus = 'activa' | 'lograda' | 'pausada' | 'archivada';

export interface Goal {
  id: string;
  title: string;
  relevance: Relevance;
  startDate: string;
  deadline: string;
  status: GoalStatus;
  createdAt: string;
}

export type Recurrence =
  | { type: 'diaria' }
  | { type: 'dias_semana'; days: number[] }
  | { type: 'cada_n_dias'; every: number };

export interface Activity {
  id: string;
  goalId: string;
  title: string;
  durationMin: number;
  recurrence: Recurrence;
  startDate: string;
  endDate: string;
  timeOfDay?: string;
  createdAt: string;
}

export interface SimpleTask {
  id: string;
  title: string;
  date: string;
  durationMin?: number;
  timeOfDay?: string;
  done: boolean;
}

export type LogStatus = 'hecha' | 'hecha_corta' | 'movida' | 'omitida';

export interface ActivityLog {
  id: string;
  activityId: string;
  date: string;
  status: LogStatus;
  actualMinutes?: number;
  movedTo?: string;
}

export interface Settings {
  jokerPerWeek: number;
  weekStartsOn: 0 | 1;
  pomodoroWorkMin: number;
  pomodoroBreakMin: number;
  notificationsEnabled: boolean;
}

export interface BackupData {
  version: 1;
  exportedAt: string;
  goals: Goal[];
  activities: Activity[];
  simpleTasks: SimpleTask[];
  activityLogs: ActivityLog[];
  settings: Settings;
}

export const DEFAULT_SETTINGS: Settings = {
  jokerPerWeek: 1,
  weekStartsOn: 1,
  pomodoroWorkMin: 25,
  pomodoroBreakMin: 5,
  notificationsEnabled: false,
};

export const RELEVANCE_COLORS: Record<Relevance, string> = {
  alta: '#E07A7A',
  media: '#F2C14E',
  baja: '#7FB2D9',
};

export const RELEVANCE_LABELS: Record<Relevance, string> = {
  alta: 'Alta',
  media: 'Media',
  baja: 'Baja',
};

export function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (ch) => {
    const r = Math.floor(Math.random() * 16);
    const v = ch === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}
