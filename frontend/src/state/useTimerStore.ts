import { create } from 'zustand';

export type TimerTargetKind = 'activity' | 'task';
export type TimerMode = 'single' | 'pomodoro';
export type TimerPhase = 'work' | 'break';

export interface TimerTarget {
  kind: TimerTargetKind;
  id: string;
  title: string;
  date: string;
  isShort: boolean;
}

interface TimerState {
  target: TimerTarget | null;
  mode: TimerMode;
  phase: TimerPhase;
  durationMin: number;
  endAt: number | null;
  remainingMs: number;
  running: boolean;
  expired: boolean;
  start(target: TimerTarget, mode: TimerMode, durationMin: number): void;
  pause(): void;
  resume(): void;
  cancel(): void;
  markExpired(): void;
  startBreak(breakMin: number): void;
  startNextWork(workMin: number): void;
}

export const useTimerStore = create<TimerState>()((set, get) => ({
  target: null,
  mode: 'single',
  phase: 'work',
  durationMin: 0,
  endAt: null,
  remainingMs: 0,
  running: false,
  expired: false,

  start: (target, mode, durationMin) => {
    const safeMin = Math.max(1, durationMin);
    set({
      target,
      mode,
      phase: 'work',
      durationMin: safeMin,
      endAt: Date.now() + safeMin * 60000,
      remainingMs: safeMin * 60000,
      running: true,
      expired: false,
    });
  },

  pause: () => {
    const { running, endAt } = get();
    if (!running || endAt === null) return;
    set({ running: false, endAt: null, remainingMs: Math.max(0, endAt - Date.now()) });
  },

  resume: () => {
    const { running, remainingMs, target } = get();
    if (running || !target || remainingMs <= 0) return;
    set({ running: true, endAt: Date.now() + remainingMs });
  },

  cancel: () =>
    set({
      target: null,
      mode: 'single',
      phase: 'work',
      durationMin: 0,
      endAt: null,
      remainingMs: 0,
      running: false,
      expired: false,
    }),

  markExpired: () => set({ running: false, endAt: null, remainingMs: 0, expired: true }),

  startBreak: (breakMin) => {
    const safeMin = Math.max(1, breakMin);
    set({
      phase: 'break',
      durationMin: safeMin,
      endAt: Date.now() + safeMin * 60000,
      remainingMs: safeMin * 60000,
      running: true,
      expired: false,
    });
  },

  startNextWork: (workMin) => {
    const safeMin = Math.max(1, workMin);
    set({
      phase: 'work',
      durationMin: safeMin,
      endAt: Date.now() + safeMin * 60000,
      remainingMs: safeMin * 60000,
      running: true,
      expired: false,
    });
  },
}));
