import InfoTooltip from './InfoTooltip';

interface KpiCardProps {
  label: string;
  value: number | string;
  sublabel?: string;
  accent?: 'blue' | 'green' | 'yellow' | 'red' | 'gray';
  tooltip?: string;
}

const accentStyles: Record<NonNullable<KpiCardProps['accent']>, string> = {
  blue: 'text-data',
  green: 'text-positive',
  yellow: 'text-ink',
  red: 'text-negative',
  gray: 'text-ink',
};

export default function KpiCard({ label, value, sublabel, accent = 'gray', tooltip }: KpiCardProps) {
  return (
    <div className="border-border bg-paper flex flex-col gap-1 rounded-lg border px-5 py-4">
      {tooltip ? (
        <InfoTooltip content={tooltip}>
          <p className="font-display text-smoke text-xs tracking-widest uppercase">{label}</p>
        </InfoTooltip>
      ) : (
        <p className="font-display text-smoke text-xs tracking-widest uppercase">{label}</p>
      )}
      <p className={`text-3xl font-bold tabular-nums ${accentStyles[accent]}`}>{value}</p>
      {sublabel && <p className="text-smoke text-xs">{sublabel}</p>}
    </div>
  );
}
