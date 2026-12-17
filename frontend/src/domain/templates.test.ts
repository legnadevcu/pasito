import { describe, expect, it } from 'vitest';
import { parseDeadlineInput } from './dates';
import {
  GOAL_TEMPLATES,
  buildActivitiesFromTemplate,
  getGoalTemplate,
  suggestedDeadline,
} from './templates';

describe('plantillas de metas', () => {
  it('incluye las metas comunes de ejemplo con actividades sugeridas', () => {
    const titles = GOAL_TEMPLATES.map((template) => template.title);
    expect(titles).toEqual(
      expect.arrayContaining(['Aprender React', 'Preparar un examen', 'Ordenar mi espacio']),
    );

    for (const template of GOAL_TEMPLATES) {
      expect(template.id.length).toBeGreaterThan(0);
      expect(template.activities.length).toBeGreaterThan(0);
      expect(template.deadlineText).toMatch(/^en \d+ (días|semanas|meses)$/);
      expect(parseDeadlineInput(template.deadlineText, '2026-01-01')).not.toBeNull();

      for (const activity of template.activities) {
        expect(activity.title.trim().length).toBeGreaterThan(0);
        expect(activity.durationMin).toBeGreaterThanOrEqual(1);
        if (activity.recurrence.type === 'dias_semana') {
          expect(activity.recurrence.days.length).toBeGreaterThan(0);
          expect(activity.recurrence.days.every((day) => day >= 0 && day <= 6)).toBe(true);
        }
        if (activity.recurrence.type === 'cada_n_dias') {
          expect(activity.recurrence.every).toBeGreaterThanOrEqual(1);
        }
      }
    }
  });

  it('calcula la fecha límite sugerida desde la fecha de inicio', () => {
    const template = getGoalTemplate('aprender-react');
    expect(template).toBeDefined();
    expect(suggestedDeadline(template!, '2026-01-15')).toBe('2026-04-15');
    expect(getGoalTemplate('no-existe')).toBeUndefined();
  });

  it('crea solo las actividades aceptadas con las fechas y la meta correctas', () => {
    const template = getGoalTemplate('preparar-examen')!;
    const firstKey = template.activities[0]!.key;
    let nextId = 0;
    const activities = buildActivitiesFromTemplate(
      template,
      [firstKey],
      { id: 'goal-1', startDate: '2026-03-01', deadline: '2026-04-12' },
      '2026-02-20T10:00:00.000Z',
      () => `id-${++nextId}`,
    );

    expect(activities).toHaveLength(1);
    expect(activities[0]).toMatchObject({
      id: 'id-1',
      goalId: 'goal-1',
      title: template.activities[0]!.title,
      durationMin: template.activities[0]!.durationMin,
      startDate: '2026-03-01',
      endDate: '2026-04-12',
      createdAt: '2026-02-20T10:00:00.000Z',
    });
    expect(activities[0]!.recurrence).toEqual(template.activities[0]!.recurrence);
  });

  it('no comparte la recurrencia por referencia y genera ids únicos', () => {
    const template = getGoalTemplate('aprender-react')!;
    const keys = template.activities.map((activity) => activity.key);
    const activities = buildActivitiesFromTemplate(
      template,
      keys,
      { id: 'goal-2', startDate: '2026-01-01', deadline: '2026-04-01' },
      '2026-01-01T00:00:00.000Z',
    );

    expect(activities).toHaveLength(template.activities.length);
    expect(new Set(activities.map((activity) => activity.id)).size).toBe(activities.length);

    const withDays = activities.find((activity) => activity.recurrence.type === 'dias_semana');
    const source = template.activities.find(
      (activity) => activity.recurrence.type === 'dias_semana',
    );
    if (
      withDays &&
      source &&
      withDays.recurrence.type === 'dias_semana' &&
      source.recurrence.type === 'dias_semana'
    ) {
      expect(withDays.recurrence.days).not.toBe(source.recurrence.days);
    }
  });
});
