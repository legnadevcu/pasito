import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Download, Upload, Trash2 } from 'lucide-react';
import { todayKey } from '../../domain/dates';
import { useAppStore } from '../../state/useAppStore';

const inputClass =
  'mt-1 block min-h-[44px] w-full rounded-xl border border-border bg-background px-3 py-2 text-[17px] text-ink';
const buttonPrimary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white transition-opacity hover:opacity-90';
const buttonSecondary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-[15px] font-semibold text-ink transition-colors hover:bg-primary-light/60';

export function Settings() {
  const { settings, updateSettings, exportBackup, importBackup, clearAll } = useAppStore();
  const [jokerPerWeek, setJokerPerWeek] = useState(String(settings.jokerPerWeek));
  const [weekStartsOn, setWeekStartsOn] = useState<'0' | '1'>(String(settings.weekStartsOn) as '0' | '1');
  const [pomodoroWorkMin, setPomodoroWorkMin] = useState(String(settings.pomodoroWorkMin));
  const [pomodoroBreakMin, setPomodoroBreakMin] = useState(String(settings.pomodoroBreakMin));
  const [notificationsEnabled, setNotificationsEnabled] = useState(settings.notificationsEnabled);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setJokerPerWeek(String(settings.jokerPerWeek));
    setWeekStartsOn(String(settings.weekStartsOn) as '0' | '1');
    setPomodoroWorkMin(String(settings.pomodoroWorkMin));
    setPomodoroBreakMin(String(settings.pomodoroBreakMin));
    setNotificationsEnabled(settings.notificationsEnabled);
  }, [settings]);

  const save = async (event: FormEvent) => {
    event.preventDefault();
    setError('');
    setMessage('');
    const joker = Number(jokerPerWeek);
    const work = Number(pomodoroWorkMin);
    const rest = Number(pomodoroBreakMin);
    if (!Number.isInteger(joker) || joker < 0 || joker > 7) {
      setError('Los días comodín por semana deben ser un número entero entre 0 y 7.');
      return;
    }
    if (!Number.isInteger(work) || work < 1 || !Number.isInteger(rest) || rest < 1) {
      setError('Los minutos de Pomodoro deben ser números enteros mayores o iguales a 1.');
      return;
    }
    await updateSettings({
      jokerPerWeek: joker,
      weekStartsOn: weekStartsOn === '0' ? 0 : 1,
      pomodoroWorkMin: work,
      pomodoroBreakMin: rest,
      notificationsEnabled,
    });
    setMessage('Ajustes guardados.');
  };

  const toggleNotifications = async (checked: boolean) => {
    setError('');
    if (!checked) {
      setNotificationsEnabled(false);
      return;
    }
    if (typeof Notification === 'undefined') {
      setError('Este navegador no soporta notificaciones.');
      setNotificationsEnabled(false);
      return;
    }
    if (Notification.permission === 'granted') {
      setNotificationsEnabled(true);
      return;
    }
    const permission = await Notification.requestPermission();
    if (permission === 'granted') {
      setNotificationsEnabled(true);
    } else {
      setNotificationsEnabled(false);
      setError('No se concedió permiso para mostrar notificaciones.');
    }
  };

  const handleExport = async () => {
    setError('');
    setMessage('');
    const data = await exportBackup();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pasito-copia-${todayKey()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setMessage('Copia de seguridad exportada.');
  };

  const handleImport = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setError('');
    setMessage('');
    try {
      const text = await file.text();
      const raw: unknown = JSON.parse(text);
      await importBackup(raw);
      setMessage('Copia de seguridad importada.');
    } catch {
      setError('El archivo no es una copia de seguridad válida de Pasito.');
    } finally {
      event.target.value = '';
    }
  };

  const handleClearAll = async () => {
    setError('');
    await clearAll();
    setConfirmDelete(false);
    setMessage('Se borraron todos los datos.');
  };

  return (
    <div className="space-y-5">
      <header>
        <h1 className="text-[28px] font-bold text-ink md:text-[32px]">Ajustes</h1>
      </header>

      <form
        onSubmit={(event) => void save(event)}
        className="space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-[15px] text-muted">
            Días comodín por semana
            <input
              type="number"
              min={0}
              max={7}
              step={1}
              value={jokerPerWeek}
              onChange={(event) => setJokerPerWeek(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-[15px] text-muted">
            Inicio de semana
            <select
              value={weekStartsOn}
              onChange={(event) => setWeekStartsOn(event.target.value as '0' | '1')}
              className={inputClass}
            >
              <option value="1">Lunes</option>
              <option value="0">Domingo</option>
            </select>
          </label>
          <label className="block text-[15px] text-muted">
            Pomodoro: trabajo (min)
            <input
              type="number"
              min={1}
              step={1}
              value={pomodoroWorkMin}
              onChange={(event) => setPomodoroWorkMin(event.target.value)}
              className={inputClass}
            />
          </label>
          <label className="block text-[15px] text-muted">
            Pomodoro: descanso (min)
            <input
              type="number"
              min={1}
              step={1}
              value={pomodoroBreakMin}
              onChange={(event) => setPomodoroBreakMin(event.target.value)}
              className={inputClass}
            />
          </label>
        </div>

        <div className="rounded-2xl bg-background p-4">
          <label className="flex min-h-[44px] cursor-pointer items-center gap-3">
            <input
              type="checkbox"
              checked={notificationsEnabled}
              onChange={(event) => void toggleNotifications(event.target.checked)}
              className="h-5 w-5 accent-primary-dark"
            />
            <span className="text-[17px] text-ink">Activar recordatorios y notificaciones</span>
          </label>
          <p className="mt-1 text-[15px] text-muted">
            Sin servidor no hay notificaciones push, así que los avisos funcionan cuando la app
            está abierta o instalada y activa.
          </p>
        </div>

        {error ? (
          <p role="alert" className="rounded-xl bg-error/15 px-3 py-2 text-[15px] text-ink">
            {error}
          </p>
        ) : null}
        {message ? (
          <p role="status" className="rounded-xl bg-primary-light px-3 py-2 text-[15px] text-ink">
            {message}
          </p>
        ) : null}

        <div className="flex justify-end">
          <button type="submit" className={buttonPrimary}>
            Guardar ajustes
          </button>
        </div>
      </form>

      <section
        aria-labelledby="copia-title"
        className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-soft"
      >
        <h2 id="copia-title" className="text-[17px] font-semibold text-ink">
          Copia de seguridad
        </h2>
        <p className="text-[15px] text-muted">
          Exporta tus datos a un archivo JSON o importa una copia anterior. Al importar se
          reemplazan los datos actuales.
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={buttonSecondary} onClick={() => void handleExport()}>
            <Download aria-hidden="true" size={18} />
            Exportar JSON
          </button>
          <button
            type="button"
            className={buttonSecondary}
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload aria-hidden="true" size={18} />
            Importar JSON
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            className="sr-only"
            aria-label="Archivo de copia de seguridad JSON"
            onChange={(event) => void handleImport(event)}
          />
        </div>
      </section>

      <section
        aria-labelledby="borrar-title"
        className="space-y-3 rounded-2xl border border-border bg-surface p-5 shadow-soft"
      >
        <h2 id="borrar-title" className="text-[17px] font-semibold text-ink">
          Borrar todos los datos
        </h2>
        <p className="text-[15px] text-muted">
          Elimina metas, actividades, tareas, registros y ajustes guardados en este navegador.
        </p>
        {confirmDelete ? (
          <div className="space-y-3 rounded-xl bg-error/10 p-4">
            <p className="text-[17px] font-semibold text-ink">
              ¿Seguro? Esta acción no se puede deshacer.
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-error px-5 py-2 text-[15px] font-semibold text-ink"
                onClick={() => void handleClearAll()}
              >
                Sí, borrar todo
              </button>
              <button
                type="button"
                className={buttonSecondary}
                onClick={() => setConfirmDelete(false)}
              >
                Cancelar
              </button>
            </div>
          </div>
        ) : (
          <button
            type="button"
            className={buttonSecondary}
            onClick={() => setConfirmDelete(true)}
          >
            <Trash2 aria-hidden="true" size={18} />
            Borrar todos los datos
          </button>
        )}
      </section>
    </div>
  );
}
