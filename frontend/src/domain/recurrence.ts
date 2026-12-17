import { differenceInCalendarDays } from 'date-fns';
import { fromDateKey, listDateKeys } from './dates';
import type { Activity, ActivityLog, Recurrence } from './types';

export type OccurrenceStatus =
  | 'hecha'
  | 'hecha_corta'
  | 'movida'
  | 'omitida'
  | 'pendiente'
  | 'programada';

export interface Occurrence {
  activityId: string;
  goalId: string;
  date: string;
  originalDate: string;
  moved: boolean;
}

export function matchesRecurrence(
  recurrence: Recurrence,
  startDate: string,
  dateKey: string,
): boolean {
  if (dateKey < startDate) return false;
  switch (recurrence.type) {
    case 'diaria':
      return true;
    case 'dias_semana':
      return recurrence.days.includes(fromDateKey(dateKey).getDay());
    case 'cada_n_dias': {
      const diff = differenceInCalendarDays(fromDateKey(dateKey), fromDateKey(startDate));
      return diff >= 0 && recurrence.every > 0 && diff % recurrence.every === 0;
    }
  }
}

export function activityOccursOn(activity: Activity, dateKey: string): boolean {
  if (dateKey < activity.startDate || dateKey > activity.endDate) return false;
  return matchesRecurrence(activity.recurrence, activity.startDate, dateKey);
}

/**
 * Construye las ocurrencias visibles en un rango de fechas.
 * - Las ocurrencias se calculan desde la recurrencia (no se guardan).
 * - Una ocurrencia con log "movida" no aparece en su día original y aparece en `movedTo`.
 */
export function buildOccurrences(
  activities: Activity[],
  logs: ActivityLog[],
  rangeStart: string,
  rangeEnd: string,
): Occurrence[] {
  const result: Occurrence[] = [];
  const seen = new Set<string>();
  const activitiesById = new Map(activities.map((a) => [a.id, a]));

  const movedAway = new Map<string, ActivityLog>();
  for (const log of logs) {
    if (log.status === 'movida' && log.movedTo) {
      movedAway.set(`${log.activityId}|${log.date}`, log);
    }
  }

  for (const activity of activities) {
    const from = rangeStart > activity.startDate ? rangeStart : activity.startDate;
    const to = rangeEnd < activity.endDate ? rangeEnd : activity.endDate;
    if (from > to) continue;
    for (const day of listDateKeys(from, to)) {
      if (!matchesRecurrence(activity.recurrence, activity.startDate, day)) continue;
      if (movedAway.has(`${activity.id}|${day}`)) continue;
      const key = `${activity.id}|${day}|${day}`;
      if (seen.has(key)) continue;
      seen.add(key);
      result.push({
        activityId: activity.id,
        goalId: activity.goalId,
        date: day,
        originalDate: day,
        moved: false,
      });
    }
  }

  for (const log of logs) {
    if (log.status !== 'movida' || !log.movedTo) continue;
    const movedTo = log.movedTo;
    if (movedTo < rangeStart || movedTo > rangeEnd) continue;
    const activity = activitiesById.get(log.activityId);
    if (!activity) continue;
    const key = `${activity.id}|${log.date}|${movedTo}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({
      activityId: activity.id,
      goalId: activity.goalId,
      date: movedTo,
      originalDate: log.date,
      moved: true,
    });
  }

  return result.sort((a, b) => a.date.localeCompare(b.date) || a.activityId.localeCompare(b.activityId));
}

export function getLogForDate(
  logs: ActivityLog[],
  activityId: string,
  date: string,
): ActivityLog | undefined {
  return logs.find((log) => log.activityId === activityId && log.date === date);
}

export function getOccurrenceStatus(
  occurrence: Occurrence,
  logs: ActivityLog[],
  today: string,
): OccurrenceStatus {
  const log = getLogForDate(logs, occurrence.activityId, occurrence.date);
  if (log) {
    if (log.status === 'hecha' || log.status === 'hecha_corta' || log.status === 'omitida') {
      return log.status;
    }
    if (log.status === 'movida') return 'movida';
  }
  return occurrence.date <= today ? 'pendiente' : 'programada';
}

export function getOccurrencesForDate(
  activities: Activity[],
  logs: ActivityLog[],
  date: string,
): Occurrence[] {
  return buildOccurrences(activities, logs, date, date);
}

/** Ocurrencias de días anteriores a hoy sin log (pendientes). */
export function getPendingOccurrences(
  activities: Activity[],
  logs: ActivityLog[],
  today: string,
): Occurrence[] {
  if (activities.length === 0) return [];
  const starts: string[] = activities.map((a) => a.startDate);
  for (const log of logs) {
    if (log.status === 'movida') {
      starts.push(log.date);
      if (log.movedTo) starts.push(log.movedTo);
    }
  }
  const earliest = starts.reduce((min, value) => (value < min ? value : min));
  if (earliest >= today) return [];
  const occurrences = buildOccurrences(activities, logs, earliest, today);
  return occurrences.filter(
    (occ) =>
      occ.date < today &&
      getOccurrenceStatus(occ, logs, today) === 'pendiente',
  );
}
