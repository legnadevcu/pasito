import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Pause, Play, Square } from 'lucide-react';
import { todayKey } from '../../domain/dates';
import { proposeShortDuration } from '../../domain/shortVersion';
import { useAppStore } from '../../state/useAppStore';
import { useTimerStore, type TimerTarget } from '../../state/useTimerStore';
import { notifyTimer, playBeep } from './timerHelpers';

interface ReadyTarget extends TimerTarget {
  baseMinutes: number;
}

const buttonPrimary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full bg-primary-dark px-5 py-2 text-[15px] font-semibold text-white transition-opacity hover:opacity-90';
const buttonSecondary =
  'inline-flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border bg-surface px-5 py-2 text-[15px] font-semibold text-ink transition-colors hover:bg-primary-light/60';

export function TimerScreen() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { activities, tasks, settings, setOccurrenceStatus, setTaskDone } = useAppStore();
  const timer = useTimerStore();
  const [nowMs, setNowMs] = useState(() => Date.now());
  const [manualElapsedMin, setManualElapsedMin] = useState<number | null>(null);

  const paramTarget = useMemo<ReadyTarget | null>(() => {
    const activityId = searchParams.get('activity');
    const taskId = searchParams.get('task');
    const date = searchParams.get('date') ?? todayKey();
    const isShort = searchParams.get('short') === '1';
    const minutesParam = Number(searchParams.get('minutes'));
    if (activityId) {
      const activity = activities.find((a) => a.id === activityId);
      if (!activity) return null;
      const baseMinutes = isShort
        ? Number.isFinite(minutesParam) && minutesParam >= 5
          ? minutesParam
          : proposeShortDuration(activity.durationMin)
        : activity.durationMin;
      return {
        kind: 'activity',
        id: activity.id,
        title: activity.title,
        date,
        isShort,
        baseMinutes,
      };
    }
    if (taskId) {
      const task = tasks.find((t) => t.id === taskId);
      if (!task) return null;
      return {
        kind: 'task',
        id: task.id,
        title: task.title,
        date,
        isShort: false,
        baseMinutes: task.durationMin ?? settings.pomodoroWorkMin,
      };
    }
    return null;
  }, [searchParams, activities, tasks, settings.pomodoroWorkMin]);

  useEffect(() => {
    if (!timer.target || !timer.running) return;
    const update = () => {
      const now = Date.now();
      setNowMs(now);
      if (timer.endAt !== null && now >= timer.endAt && !timer.expired) {
        const body =
          timer.phase === 'break'
            ? 'Descanso terminado'
            : (timer.target?.title ?? 'Temporizador terminado');
        timer.markExpired();
        playBeep();
        if (settings.notificationsEnabled) notifyTimer(body);
      }
    };
    update();
    const interval = window.setInterval(update, 250);
    return () => window.clearInterval(interval);
  }, [timer, settings.notificationsEnabled]);

  const remainingMs =
    timer.running && timer.endAt !== null
      ? Math.max(0, timer.endAt - nowMs)
      : timer.remainingMs;
  const totalSeconds = Math.ceil(remainingMs / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  const clock = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;

  const startTimer = (mode: 'single' | 'pomodoro') => {
    if (!paramTarget) return;
    const target: TimerTarget = {
      kind: paramTarget.kind,
      id: paramTarget.id,
      title: paramTarget.title,
      date: paramTarget.date,
      isShort: paramTarget.isShort,
    };
    setManualElapsedMin(null);
    setNowMs(Date.now());
    timer.start(
      target,
      mode,
      mode === 'single' ? paramTarget.baseMinutes : settings.pomodoroWorkMin,
    );
  };

  const finishEarly = () => {
    if (!timer.target) return;
    const remaining =
      timer.running && timer.endAt !== null
        ? Math.max(0, timer.endAt - Date.now())
        : timer.remainingMs;
    const elapsed = Math.max(
      1,
      Math.round((timer.durationMin * 60000 - remaining) / 60000),
    );
    setManualElapsedMin(elapsed);
    timer.markExpired();
  };

  const completeAndExit = async () => {
    if (!timer.target) return;
    const actualMinutes = manualElapsedMin ?? timer.durationMin;
    if (timer.target.kind === 'activity') {
      await setOccurrenceStatus(
        timer.target.id,
        timer.target.date,
        timer.target.isShort ? 'hecha_corta' : 'hecha',
        actualMinutes,
      );
    } else {
      await setTaskDone(timer.target.id, true);
    }
    timer.cancel();
    navigate('/');
  };

  const exit = () => {
    timer.cancel();
    navigate('/');
  };

  if (timer.target) {
    const modeLabel =
      timer.mode === 'pomodoro'
        ? timer.phase === 'work'
          ? 'Pomodoro · Trabajo'
          : 'Pomodoro · Descanso'
        : timer.target.isShort
          ? 'Versión corta'
          : 'Bloque único';

    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-6 text-center">
        <div>
          <p className="text-[15px] font-semibold uppercase tracking-wide text-muted">
            {modeLabel}
          </p>
          <h1 className="mt-1 text-[24px] font-bold text-ink">{timer.target.title}</h1>
        </div>

        <p
          className="text-[56px] font-semibold leading-none tabular-nums text-ink md:text-[72px]"
          aria-live="polite"
          aria-label={`Tiempo restante: ${minutes} minutos y ${seconds} segundos`}
        >
          {clock}
        </p>

        {timer.expired ? (
          timer.phase === 'work' ? (
            <div className="w-full space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
              <h2 className="text-[20px] font-bold text-ink">¿Terminaste?</h2>
              <div className="flex flex-col gap-2">
                <button type="button" className={buttonPrimary} onClick={() => void completeAndExit()}>
                  Sí, marcar
                </button>
                {timer.mode === 'pomodoro' ? (
                  <button
                    type="button"
                    className={buttonSecondary}
                    onClick={() => {
                      setManualElapsedMin(null);
                      timer.startBreak(settings.pomodoroBreakMin);
                    }}
                  >
                    No, seguir con descanso
                  </button>
                ) : (
                  <button type="button" className={buttonSecondary} onClick={exit}>
                    No
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="w-full space-y-4 rounded-2xl border border-border bg-surface p-5 shadow-soft">
              <h2 className="text-[20px] font-bold text-ink">Descanso terminado</h2>
              <div className="flex flex-col gap-2">
                <button
                  type="button"
                  className={buttonPrimary}
                  onClick={() => {
                    setManualElapsedMin(null);
                    timer.startNextWork(settings.pomodoroWorkMin);
                  }}
                >
                  Empezar otro bloque
                </button>
                <button type="button" className={buttonSecondary} onClick={exit}>
                  Terminar
                </button>
              </div>
            </div>
          )
        ) : (
          <div className="flex w-full flex-col gap-2">
            <button
              type="button"
              className={buttonPrimary}
              onClick={() => (timer.running ? timer.pause() : timer.resume())}
            >
              {timer.running ? (
                <>
                  <Pause aria-hidden="true" size={18} />
                  Pausar
                </>
              ) : (
                <>
                  <Play aria-hidden="true" size={18} />
                  Reanudar
                </>
              )}
            </button>
            <button type="button" className={buttonSecondary} onClick={finishEarly}>
              <Square aria-hidden="true" size={16} />
              Terminar
            </button>
            <button type="button" className={buttonSecondary} onClick={exit}>
              Cancelar
            </button>
          </div>
        )}
      </div>
    );
  }

  if (paramTarget) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-6 text-center">
        <div>
          <p className="text-[15px] font-semibold uppercase tracking-wide text-muted">
            {paramTarget.kind === 'activity'
              ? paramTarget.isShort
                ? 'Versión corta'
                : 'Actividad'
              : 'Tarea secundaria'}
          </p>
          <h1 className="mt-1 text-[24px] font-bold text-ink">{paramTarget.title}</h1>
          <p className="mt-1 text-[15px] text-muted">
            {paramTarget.isShort
              ? `${paramTarget.baseMinutes} minutos`
              : `Duración: ${paramTarget.baseMinutes} minutos`}
          </p>
        </div>
        <div className="flex w-full flex-col gap-2">
          <button type="button" className={buttonPrimary} onClick={() => startTimer('single')}>
            Iniciar bloque único
          </button>
          <button type="button" className={buttonSecondary} onClick={() => startTimer('pomodoro')}>
            Iniciar Pomodoro
          </button>
        </div>
        <p className="text-[15px] text-muted">
          Pomodoro: trabajo de {settings.pomodoroWorkMin} min y descanso de{' '}
          {settings.pomodoroBreakMin} min.
        </p>
        <Link to="/" className="text-[15px] font-semibold text-primary-dark underline">
          Volver a Hoy
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto flex min-h-[70vh] max-w-md flex-col items-center justify-center gap-4 text-center">
      <p className="text-[17px] text-muted">No hay ningún temporizador activo.</p>
      <Link to="/" className="text-[17px] font-semibold text-primary-dark underline">
        Ir a Hoy
      </Link>
    </div>
  );
}
