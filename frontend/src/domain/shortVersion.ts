/** La versión corta (mini-reto) se ofrece para actividades de 15 minutos o más. */
export function isShortVersionAvailable(durationMin: number): boolean {
  return durationMin >= 15;
}

/**
 * Duración propuesta para la versión corta: la mitad de la duración,
 * redondeada a múltiplos de 5, con mínimo de 5 minutos.
 */
export function proposeShortDuration(durationMin: number): number {
  const half = durationMin / 2;
  const rounded = Math.round(half / 5) * 5;
  return Math.max(5, rounded);
}
