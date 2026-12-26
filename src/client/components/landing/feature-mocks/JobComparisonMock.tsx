/** @fileoverview Static landing-page mock of the Tenure job comparison table, rendered as real DOM for the feature showcase. */

interface ComparisonRow {
  label: string;
  a: string;
  b: string;
  c: string;
  strong: 'a' | 'b' | null;
  variant: 'head' | 'sub' | 'chip' | 'fit' | 'text';
}

const rows: ComparisonRow[] = [
  {
    label: 'Role',
    a: 'Senior Product Designer',
    b: 'Staff Product Designer',
    c: 'Design Lead',
    strong: null,
    variant: 'head',
  },
  {
    label: 'Company',
    a: 'Northwind Studio',
    b: 'Lumen Labs',
    c: 'Atlas Type',
    strong: null,
    variant: 'sub',
  },
  {
    label: 'Salary',
    a: '€90k–120k',
    b: '€110k–140k',
    c: '€130k',
    strong: 'b',
    variant: 'text',
  },
  {
    label: 'Location',
    a: 'Berlin · Hybrid',
    b: 'Amsterdam · Remote',
    c: 'Munich',
    strong: null,
    variant: 'text',
  },
  {
    label: 'Stage',
    a: 'Interview',
    b: 'Offer',
    c: 'Applied',
    strong: 'b',
    variant: 'chip',
  },
  {
    label: 'Fit',
    a: '82%',
    b: '91%',
    c: '—',
    strong: 'b',
    variant: 'fit',
  },
];

function Chip({ children, accent }: { children: string; accent: boolean }) {
  return (
    <span
      className={
        accent
          ? 'font-display inline-flex rounded-full bg-[#3B71CA]/10 px-2 py-0.5 text-[11px] font-medium tracking-wide text-[#3B71CA] uppercase'
          : 'font-display bg-sand text-smoke inline-flex rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide uppercase'
      }
    >
      {children}
    </span>
  );
}

function FitBar({ value, accent }: { value: string; accent: boolean }) {
  const pct = parseInt(value, 10);
  if (Number.isNaN(pct)) {
    return <span className="text-smoke text-xs">{value}</span>;
  }
  return (
    <div>
      <span
        className={
          accent
            ? 'font-display text-sm font-semibold text-[#3B71CA]'
            : 'font-display text-ink text-sm font-medium'
        }
      >
        {value}
      </span>
      <div className="bg-sand mt-1.5 h-1 w-full overflow-hidden rounded-full">
        <div
          className={accent ? 'h-full rounded-full bg-[#3B71CA]' : 'bg-smoke h-full rounded-full'}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

function ValueCell({ row, col }: { row: ComparisonRow; col: 'a' | 'b' | 'c' }) {
  const value = row[col];
  const accent = row.strong === col;
  const peek = col === 'c';

  if (row.variant === 'head') {
    return (
      <p
        className={`font-display text-sm leading-snug font-semibold ${
          peek ? 'text-smoke/70' : 'text-ink'
        }`}
      >
        {value}
      </p>
    );
  }

  if (row.variant === 'sub') {
    return <p className={`text-xs ${peek ? 'text-smoke/70' : 'text-smoke'}`}>{value}</p>;
  }

  if (row.variant === 'chip') {
    return <Chip accent={accent && !peek}>{value}</Chip>;
  }

  if (row.variant === 'fit') {
    return peek ? (
      <span className="text-smoke/70 text-xs">{value}</span>
    ) : (
      <FitBar value={value} accent={accent} />
    );
  }

  return (
    <p
      className={
        peek
          ? 'text-smoke/70 text-xs'
          : accent
            ? 'font-display text-sm font-medium text-[#3B71CA]'
            : 'text-ink text-sm'
      }
    >
      {value}
    </p>
  );
}

export function JobComparisonMock() {
  return (
    <div className="bg-paper h-full w-full">
      <div className="flex flex-col p-6">
        <p className="font-display text-smoke text-[11px] tracking-widest uppercase">Compare</p>
        <h2 className="font-display text-ink mt-1 text-lg font-bold">Compare Roles</h2>
        <p className="text-smoke mt-1 text-xs">
          Evaluate two postings side by side to support your decision.
        </p>

        <div className="border-border mt-4 overflow-hidden rounded-lg border">
          <div className="grid grid-cols-[110px_minmax(0,1fr)_minmax(0,1fr)_64px]">
            {rows.map((row, rowIndex) => {
              const isLast = rowIndex === rows.length - 1;
              const cellBorder = isLast ? '' : 'border-b border-border';
              return (
                <div key={row.label} className="contents">
                  <div
                    className={`font-display bg-sand text-smoke flex items-center px-3 py-3.5 text-[11px] font-semibold tracking-widest uppercase ${cellBorder} border-border border-r`}
                  >
                    {row.label}
                  </div>
                  <div className={`px-3 py-3.5 ${cellBorder} border-border border-r`}>
                    <ValueCell row={row} col="a" />
                  </div>
                  <div className={`px-3 py-3.5 ${cellBorder} border-border border-r`}>
                    <ValueCell row={row} col="b" />
                  </div>
                  <div className={`bg-sand/40 px-3 py-3.5 ${cellBorder}`}>
                    <ValueCell row={row} col="c" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
