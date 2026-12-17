import { describe, expect, it } from 'vitest';
import { isShortVersionAvailable, proposeShortDuration } from './shortVersion';

describe('versión corta', () => {
  it('se ofrece solo desde 15 minutos', () => {
    expect(isShortVersionAvailable(14)).toBe(false);
    expect(isShortVersionAvailable(15)).toBe(true);
    expect(isShortVersionAvailable(60)).toBe(true);
  });

  it('propone la mitad redondeada a múltiplos de 5 con mínimo 5', () => {
    expect(proposeShortDuration(5)).toBe(5);
    expect(proposeShortDuration(15)).toBe(10);
    expect(proposeShortDuration(20)).toBe(10);
    expect(proposeShortDuration(25)).toBe(15);
    expect(proposeShortDuration(30)).toBe(15);
    expect(proposeShortDuration(17)).toBe(10);
  });
});
