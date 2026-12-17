import { parseDeadlineInput } from './dates';
import { newId, type Activity, type Goal, type Recurrence, type Relevance } from './types';

export interface TemplateActivity {
  key: string;
  title: string;
  durationMin: number;
  recurrence: Recurrence;
}

export interface GoalTemplate {
  id: string;
  title: string;
  relevance: Relevance;
  deadlineText: string;
  activities: TemplateActivity[];
}

export interface TemplateSelection {
  templateId: string;
  acceptedActivityKeys: string[];
}

/**
 * Catálogo de plantillas de la Etapa 2. Cada plantilla sugiere una meta común
 * con actividades, frecuencia y duración que el usuario puede editar al crear.
 */
export const GOAL_TEMPLATES: GoalTemplate[] = [
  {
    id: 'aprender-react',
    title: 'Aprender React',
    relevance: 'alta',
    deadlineText: 'en 3 meses',
    activities: [
      {
        key: 'estudiar-react',
        title: 'Estudiar React',
        durationMin: 45,
        recurrence: { type: 'dias_semana', days: [1, 3, 5] },
      },
      {
        key: 'practicar-proyecto',
        title: 'Practicar con un proyecto',
        durationMin: 60,
        recurrence: { type: 'dias_semana', days: [2, 4] },
      },
    ],
  },
  {
    id: 'preparar-examen',
    title: 'Preparar un examen',
    relevance: 'alta',
    deadlineText: 'en 6 semanas',
    activities: [
      {
        key: 'repasar-apuntes',
        title: 'Repasar apuntes',
        durationMin: 30,
        recurrence: { type: 'dias_semana', days: [1, 2, 3, 4, 5] },
      },
      {
        key: 'ejercicios-practicos',
        title: 'Hacer ejercicios prácticos',
        durationMin: 45,
        recurrence: { type: 'dias_semana', days: [2, 4] },
      },
      {
        key: 'simulacro-examen',
        title: 'Simulacro de examen',
        durationMin: 60,
        recurrence: { type: 'dias_semana', days: [6] },
      },
    ],
  },
  {
    id: 'ordenar-espacio',
    title: 'Ordenar mi espacio',
    relevance: 'media',
    deadlineText: 'en 2 semanas',
    activities: [
      {
        key: 'ordenar-zona',
        title: 'Ordenar una zona',
        durationMin: 25,
        recurrence: { type: 'dias_semana', days: [1, 3, 5] },
      },
      {
        key: 'revisar-guardar',
        title: 'Revisar y guardar',
        durationMin: 15,
        recurrence: { type: 'dias_semana', days: [6] },
      },
    ],
  },
];

export function getGoalTemplate(id: string | null | undefined): GoalTemplate | undefined {
  if (!id) return undefined;
  return GOAL_TEMPLATES.find((template) => template.id === id);
}

export function suggestedDeadline(template: GoalTemplate, startDate: string): string | null {
  return parseDeadlineInput(template.deadlineText, startDate);
}

function cloneRecurrence(recurrence: Recurrence): Recurrence {
  switch (recurrence.type) {
    case 'diaria':
      return { type: 'diaria' };
    case 'dias_semana':
      return { type: 'dias_semana', days: [...recurrence.days] };
    case 'cada_n_dias':
      return { type: 'cada_n_dias', every: recurrence.every };
  }
}

/** Construye las actividades aceptadas de una plantilla para una meta recién creada. */
export function buildActivitiesFromTemplate(
  template: GoalTemplate,
  acceptedKeys: readonly string[],
  goal: Pick<Goal, 'id' | 'startDate' | 'deadline'>,
  createdAt: string,
  idFactory: () => string = newId,
): Activity[] {
  const accepted = new Set(acceptedKeys);
  return template.activities
    .filter((activity) => accepted.has(activity.key))
    .map((activity) => ({
      id: idFactory(),
      goalId: goal.id,
      title: activity.title,
      durationMin: activity.durationMin,
      recurrence: cloneRecurrence(activity.recurrence),
      startDate: goal.startDate,
      endDate: goal.deadline,
      createdAt,
    }));
}
