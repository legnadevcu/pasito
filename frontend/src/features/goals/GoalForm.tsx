import { useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { parseDeadlineInput, todayKey } from '../../domain/dates';
import { describeRecurrence } from '../../domain/labels';
import {
  GOAL_TEMPLATES,
  getGoalTemplate,
  suggestedDeadline,
  type GoalTemplate,
} from '../../domain/templates';
import type { GoalStatus, Relevance } from '../../domain/types';
import { useAppStore } from '../../state/useAppStore';

export function GoalForm() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { goals, createGoal, updateGoal } = useAppStore();
  const editing = goals.find((goal) => goal.id === id);

  const [title, setTitle] = useState(editing?.title ?? '');
  const [relevance, setRelevance] = useState<Relevance>(editing?.relevance ?? 'media');
  const [startDate, setStartDate] = useState(editing?.startDate ?? todayKey());
  const [deadlineDate, setDeadlineDate] = useState(editing?.deadline ?? '');
  const [relativeText, setRelativeText] = useState('');
  const [status, setStatus] = useState<GoalStatus>(editing?.status ?? 'activa');
  const [templateId, setTemplateId] = useState<string | null>(null);
  const [acceptedActivityKeys, setAcceptedActivityKeys] = useState<string[]>([]);
  const [error, setError] = useState('');

  const selectedTemplate = getGoalTemplate(templateId);

  if (id && !editing) {
    return (
      <div className="space-y-4">
        <p className="text-[17px] text-muted">Meta no encontrada.</p>
        <Link to="/goals" className="text-[17px] font-semibold text-primary-dark underline">
          Volver a Metas
        </Link>
      </div>
    );
  }

  const selectTemplate = (template: GoalTemplate) => {
    const start = startDate || todayKey();
    setTemplateId(template.id);
    setTitle(template.title);
    setRelevance(template.relevance);
    setRelativeText(template.deadlineText);
    setDeadlineDate(suggestedDeadline(template, start) ?? '');
    setAcceptedActivityKeys(template.activities.map((activity) => activity.key));
    setError('');
  };

  const toggleTemplateActivity = (key: string) => {
    setAcceptedActivityKeys((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key],
    );
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    const cleanTitle = title.trim();
    if (!cleanTitle) {
      setError('El título es obligatorio.');
      return;
    }
    if (!startDate) {
      setError('Elige una fecha de inicio.');
      return;
    }

    let deadline = deadlineDate;
    if (relativeText.trim()) {
      const parsed = parseDeadlineInput(relativeText, startDate);
      if (!parsed) {
        setError('No se entendió el plazo. Escribe, por ejemplo, “en 3 meses” o elige una fecha.');
        return;
      }
      deadline = parsed;
    }
    if (!deadline) {
      setError('Indica el plazo o elige una fecha límite.');
      return;
    }
    if (deadline < startDate) {
      setError('La fecha límite no puede ser anterior al inicio.');
      return;
    }

    if (editing) {
      await updateGoal({
        ...editing,
        title: cleanTitle,
        relevance,
        startDate,
        deadline,
        status,
      });
      navigate(`/goals/${editing.id}`);
    } else {
      const templateSelection =
        templateId && selectedTemplate
          ? { templateId, acceptedActivityKeys }
          : undefined;
      const created = await createGoal(
        { title: cleanTitle, relevance, startDate, deadline },
        templateSelection,
      );
      navigate(`/goals/${created.id}`);
    }
  };

  return (
    <div className="space-y-5">
      <Link
        to={editing ? `/goals/${editing.id}` : '/goals'}
        className="inline-flex min-h-[44px] items-center gap-2 text-[15px] font-semibold text-primary-dark"
      >
        <ArrowLeft aria-hidden="true" size={18} />
        {editing ? 'Volver al detalle' : 'Volver a Metas'}
      </Link>

      <h1 className="text-[28px] font-bold text-ink md:text-[32px]">
        {editing ? 'Editar meta' : 'Nueva meta'}
      </h1>

      {!editing ? (
        <section
          aria-labelledby="plantillas-title"
          className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-soft"
        >
          <div>
            <h2 id="plantillas-title" className="text-[17px] font-semibold text-ink">
              Empezar desde una plantilla
            </h2>
            <p className="mt-1 text-[15px] text-muted">
              Elige una meta sugerida para completar el formulario. Puedes editar todo antes de
              crearla.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" role="group" aria-label="Plantillas de metas">
            {GOAL_TEMPLATES.map((template) => {
              const selected = templateId === template.id;
              return (
                <button
                  key={template.id}
                  type="button"
                  aria-pressed={selected}
                  onClick={() => selectTemplate(template)}
                  className={`min-h-[44px] rounded-full border px-4 py-2 text-[15px] font-semibold transition-colors ${
                    selected
                      ? 'border-primary-dark bg-primary-light text-primary-dark'
                      : 'border-border bg-surface text-ink hover:bg-primary-light/60'
                  }`}
                >
                  {template.title}
                </button>
              );
            })}
          </div>

          {selectedTemplate ? (
            <div className="rounded-2xl bg-background p-4">
              <fieldset>
                <legend className="text-[15px] font-semibold text-ink">
                  Actividades sugeridas
                </legend>
                <p className="text-[15px] text-muted">
                  Se crearán junto con la meta. Puedes desmarcar las que no quieras y editarlas
                  después.
                </p>
                <ul className="mt-2 space-y-1">
                  {selectedTemplate.activities.map((activity) => {
                    const checked = acceptedActivityKeys.includes(activity.key);
                    return (
                      <li key={activity.key}>
                        <label className="flex min-h-[44px] cursor-pointer items-center gap-3 py-1 text-[15px] text-ink">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleTemplateActivity(activity.key)}
                            className="h-5 w-5 shrink-0 accent-primary-dark"
                          />
                          <span>
                            <span className="font-semibold">{activity.title}</span>
                            <span className="text-muted">
                              {' '}
                              · {activity.durationMin} min · {describeRecurrence(activity.recurrence)}
                            </span>
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </fieldset>
            </div>
          ) : null}
        </section>
      ) : null}

      <form
        onSubmit={(event) => void submit(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
      >
        <label className="block text-[15px] text-muted">
          Título
          <input
            type="text"
            required
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[15px] text-muted">
            Relevancia
            <select
              value={relevance}
              onChange={(event) => setRelevance(event.target.value as Relevance)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            >
              <option value="alta">Alta</option>
              <option value="media">Media</option>
              <option value="baja">Baja</option>
            </select>
          </label>

          <label className="block text-[15px] text-muted">
            Fecha de inicio
            <input
              type="date"
              required
              value={startDate}
              onChange={(event) => setStartDate(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[15px] text-muted">
            Plazo (por ejemplo, “en 3 meses”)
            <input
              type="text"
              placeholder="en 3 meses"
              value={relativeText}
              onChange={(event) => setRelativeText(event.target.value)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
          <label className="block text-[15px] text-muted">
            O elegir fecha límite
            <input
              type="date"
              value={deadlineDate}
              min={startDate}
              onChange={(event) => {
                setDeadlineDate(event.target.value);
                setRelativeText('');
              }}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink"
            />
          </label>
        </div>
        <p className="text-[15px] text-muted">
          Si escribes un plazo, se calcula desde la fecha de inicio. Si no, se usa la fecha elegida.
        </p>

        {editing ? (
          <label className="block text-[15px] text-muted">
            Estado
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as GoalStatus)}
              className="mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink sm:w-1/2"
            >
              <option value="activa">Activa</option>
              <option value="pausada">Pausada</option>
              <option value="lograda">Lograda</option>
              <option value="archivada">Archivada</option>
            </select>
          </label>
        ) : null}

        {error ? (
          <p role="alert" className="rounded-xl bg-error/15 px-3 py-2 text-[15px] text-ink">
            {error}
          </p>
        ) : null}

        <div className="flex flex-wrap justify-end gap-2">
          <Link
            to={editing ? `/goals/${editing.id}` : '/goals'}
            className="inline-flex min-h-[44px] items-center rounded-full border border-border bg-surface px-5 py-2 text-[15px] font-semibold text-ink"
          >
            Cancelar
          </Link>
          <button
            type="submit"
            className="inline-flex min-h-[44px] items-center rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white"
          >
            {editing ? 'Guardar cambios' : 'Crear meta'}
          </button>
        </div>
      </form>
    </div>
  );
}
