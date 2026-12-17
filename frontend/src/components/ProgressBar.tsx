interface ProgressBarProps {
  value: number;
  label?: string;
  color?: string;
}

export function ProgressBar({ value, label = 'Progreso', color = '#4F9D8F' }: ProgressBarProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(value)));
  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={clamped}
      aria-label={label}
      className="h-2.5 w-full overflow-hidden rounded-full bg-primary-light"
    >
      <div
        className="h-full rounded-full transition-all duration-200"
        style={{ width: `${clamped}%`, backgroundColor: color }}
      />
    </div>
  );
}
