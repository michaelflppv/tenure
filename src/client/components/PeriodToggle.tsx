import { cn, FOCUS_RING_CLS } from '@/lib/utils';

const PERIODS = ['30d', '90d', '12m'] as const;
export type Period = (typeof PERIODS)[number];

interface PeriodToggleProps {
  value: Period;
  onChange: (period: Period) => void;
}

export default function PeriodToggle({ value, onChange }: PeriodToggleProps) {
  return (
    <div className="border-border bg-sand flex rounded-full border p-0.5">
      {PERIODS.map(p => (
        <button
          key={p}
          onClick={() => onChange(p)}
          className={cn(
            'font-display rounded-full px-3 py-1 text-sm font-medium transition-colors',
            FOCUS_RING_CLS,
            value === p ? 'bg-paper text-ink' : 'text-smoke hover:text-ink',
          )}
        >
          {p}
        </button>
      ))}
    </div>
  );
}
