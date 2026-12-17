import { z } from 'zod';

export const dateKeySchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'La fecha debe tener el formato YYYY-MM-DD');

export const timeOfDaySchema = z
  .string()
  .regex(/^([01]\d|2[0-3]):[0-5]\d$/, 'La hora debe tener el formato HH:mm');

export const relevanceSchema = z.enum(['alta', 'media', 'baja']);

export const goalStatusSchema = z.enum(['activa', 'lograda', 'pausada', 'archivada']);

export const goalSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  relevance: relevanceSchema,
  startDate: dateKeySchema,
  deadline: dateKeySchema,
  status: goalStatusSchema,
  createdAt: z.string(),
});

export const recurrenceSchema = z.discriminatedUnion('type', [
  z.object({ type: z.literal('diaria') }),
  z.object({
    type: z.literal('dias_semana'),
    days: z.array(z.number().int().min(0).max(6)).min(1),
  }),
  z.object({ type: z.literal('cada_n_dias'), every: z.number().int().positive() }),
]);

export const activitySchema = z.object({
  id: z.string().min(1),
  goalId: z.string().min(1),
  title: z.string().min(1),
  durationMin: z.number().int().positive(),
  recurrence: recurrenceSchema,
  startDate: dateKeySchema,
  endDate: dateKeySchema,
  timeOfDay: timeOfDaySchema.optional(),
  createdAt: z.string(),
});

export const simpleTaskSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  date: dateKeySchema,
  durationMin: z.number().int().positive().optional(),
  timeOfDay: timeOfDaySchema.optional(),
  done: z.boolean(),
});

export const logStatusSchema = z.enum(['hecha', 'hecha_corta', 'movida', 'omitida']);

export const activityLogSchema = z.object({
  id: z.string().min(1),
  activityId: z.string().min(1),
  date: dateKeySchema,
  status: logStatusSchema,
  actualMinutes: z.number().nonnegative().optional(),
  movedTo: dateKeySchema.optional(),
});

export const settingsSchema = z.object({
  jokerPerWeek: z.number().int().min(0).max(7),
  weekStartsOn: z.union([z.literal(0), z.literal(1)]),
  pomodoroWorkMin: z.number().int().positive(),
  pomodoroBreakMin: z.number().int().positive(),
  notificationsEnabled: z.boolean(),
});

export const backupSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  goals: z.array(goalSchema),
  activities: z.array(activitySchema),
  simpleTasks: z.array(simpleTaskSchema),
  activityLogs: z.array(activityLogSchema),
  settings: settingsSchema,
});

export type BackupDataInput = z.infer<typeof backupSchema>;
