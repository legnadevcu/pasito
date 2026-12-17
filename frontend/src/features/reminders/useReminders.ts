import { useEffect } from 'react';
import { todayKey } from '../../domain/dates';
import { getOccurrenceStatus, getOccurrencesForDate } from '../../domain/recurrence';
import { useAppStore } from '../../state/useAppStore';

function minutesOf(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + (minutes || 0);
}

function nowMinutes(): number {
  const now = new Date();
  return now.getHours() * 60 + now.getMinutes();
}

/**
 * Recordatorios locales: mientras la app está abierta o instalada y activa,
 * avisa cuando llega la hora de una actividad o tarea con timeOfDay.
 */
export function useReminders(): void {
  useEffect(() => {
    const check = () => {
      try {
        const { settings, activities, tasks, logs } = useAppStore.getState();
        if (!settings.notificationsEnabled) return;
        if (typeof Notification === 'undefined' || Notification.permission !== 'granted') return;
        const today = todayKey();
        const current = nowMinutes();
        let notified: Record<string, true> = {};
        try {
          notified = JSON.parse(localStorage.getItem('pasito-notified') ?? '{}') as Record<
            string,
            true
          >;
        } catch {
          notified = {};
        }
        let changed = false;
        const notify = (key: string, body: string) => {
          if (notified[key]) return;
          new Notification('Pasito', {
            body,
            icon: `${import.meta.env.BASE_URL}icons/icon-192.png`,
          });
          notified[key] = true;
          changed = true;
        };

        for (const occ of getOccurrencesForDate(activities, logs, today)) {
          const activity = activities.find((a) => a.id === occ.activityId);
          if (!activity?.timeOfDay) continue;
          if (minutesOf(activity.timeOfDay) > current) continue;
          const key = `a:${today}:${activity.id}:${activity.timeOfDay}`;
          const status = getOccurrenceStatus(occ, logs, today);
          if (status === 'hecha' || status === 'hecha_corta' || status === 'omitida') {
            if (!notified[key]) {
              notified[key] = true;
              changed = true;
            }
            continue;
          }
          notify(key, `Es hora de: ${activity.title}`);
        }

        for (const task of tasks) {
          if (task.date !== today || task.done || !task.timeOfDay) continue;
          if (minutesOf(task.timeOfDay) > current) continue;
          notify(`t:${today}:${task.id}:${task.timeOfDay}`, `Tarea: ${task.title}`);
        }

        if (changed) {
          localStorage.setItem('pasito-notified', JSON.stringify(notified));
        }
      } catch {
        // Si el almacenamiento o las notificaciones fallan, no se interrumpe la app.
      }
    };

    check();
    const interval = window.setInterval(check, 30000);
    return () => window.clearInterval(interval);
  }, []);
}
