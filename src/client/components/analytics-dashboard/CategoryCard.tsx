import type { CategoryDemandItem } from '@/api/analytics';
import { JOB_FIELDS, JOB_FIELD_LABELS, type JobField } from '@/models/jobPosting';
import InfoTooltip from '../InfoTooltip';

interface CategoryCardProps {
  items: CategoryDemandItem[];
}

export default function CategoryCard({ items }: CategoryCardProps) {
  const max = Math.max(...items.map(item => item.count), 1);

  return (
    <div className="border-border bg-paper text-ink rounded-lg border p-6">
      <h3 className="font-display text-smoke mb-5 text-sm font-semibold tracking-widest uppercase">
        <InfoTooltip content="Which categories candidates are interested in, measured from 'Saved' stage or beyond.">
          <span>Demand by category</span>
        </InfoTooltip>
      </h3>

      {items.length === 0 ? (
        <p className="text-smoke text-sm">No category data available.</p>
      ) : (
        <div className="flex flex-col gap-4">
          {items.map(item => {
            const pct = Math.max(Math.round((item.count / max) * 100), 4);
            const displayLabel = JOB_FIELDS.includes(item.label as JobField)
              ? JOB_FIELD_LABELS[item.label as JobField]
              : item.label;

            return (
              <div
                key={item.label}
                className="grid min-h-5 grid-cols-[5rem_minmax(0,1fr)_2.5rem] items-center gap-3"
              >
                <span className="font-display text-smoke text-right text-xs leading-tight break-words whitespace-normal">
                  {displayLabel}
                </span>
                <div className="bg-sand rounded-full">
                  <div
                    className="bg-data h-5 rounded-full transition-all duration-500"
                    style={{ width: `${pct}%` }}
                    title={`${item.rate}% of demand`}
                  />
                </div>
                <span className="text-ink w-10 shrink-0 text-right text-sm font-semibold tabular-nums">
                  {item.count.toLocaleString()}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
