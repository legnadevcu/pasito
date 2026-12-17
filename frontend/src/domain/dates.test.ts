import { describe, expect, it } from 'vitest';
import {
  addDaysKey,
  displayDate,
  fromDateKey,
  getMonthCalendarDays,
  parseDeadlineInput,
  toDateKey,
} from './dates';

describe('dates', () => {
  it('convierte claves YYYY-MM-DD a fecha local y viceversa sin corrimiento', () => {
    const date = fromDateKey('2026-12-17');
    expect(date.getFullYear()).toBe(2026);
    expect(date.getMonth()).toBe(11);
    expect(date.getDate()).toBe(17);
    expect(toDateKey(date)).toBe('2026-12-17');
  });

  it('interpreta plazos "en X días/semanas/meses"', () => {
    expect(parseDeadlineInput('en 3 días', '2026-01-10')).toBe('2026-01-13');
    expect(parseDeadlineInput('en 2 semanas', '2026-01-10')).toBe('2026-01-24');
    expect(parseDeadlineInput('en 1 mes', '2026-01-10')).toBe('2026-02-10');
    expect(parseDeadlineInput('en 1 mes', '2026-12-20')).toBe('2027-01-20');
  });

  it('acepta fechas YYYY-MM-DD válidas y rechaza inválidas o texto raro', () => {
    expect(parseDeadlineInput('2026-12-31', '2026-01-10')).toBe('2026-12-31');
    expect(parseDeadlineInput('2026-02-30', '2026-01-10')).toBeNull();
    expect(parseDeadlineInput('mañana', '2026-01-10')).toBeNull();
    expect(parseDeadlineInput('en 0 días', '2026-01-10')).toBeNull();
    expect(parseDeadlineInput('', '2026-01-10')).toBeNull();
  });

  it('formatea fechas en español', () => {
    expect(displayDate('2026-12-17')).toContain('diciembre');
  });

  it('arma el calendario mensual con semanas completas según inicio de semana', () => {
    const days = getMonthCalendarDays('2026-12-17', 1);
    expect(days.length % 7).toBe(0);
    expect(days).toContain('2026-12-01');
    expect(days).toContain('2026-12-31');
    expect(fromDateKey(days[0]).getDay()).toBe(1);
    expect(addDaysKey('2026-12-31', 1)).toBe('2027-01-01');
  });
});
