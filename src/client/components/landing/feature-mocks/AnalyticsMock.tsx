/** @fileoverview Static, presentational recreation of the company analytics dashboard for the landing page. */

interface MockKpi {
  label: string;
  value: string;
  accent: 'blue' | 'green' | 'gray';
}

interface MockStage {
  label: string;
  count: number;
}

const KPIS: MockKpi[] = [
  { label: 'Tracked candidates', value: '128', accent: 'blue' },
  { label: 'Apply → interview', value: '42%', accent: 'green' },
  { label: 'Median days to apply', value: '3.4d', accent: 'gray' },
];

const STAGES: MockStage[] = [
  { label: 'Saved', count: 128 },
  { label: 'Applied', count: 96 },
  { label: 'Interview', count: 40 },
  { label: 'Offer', count: 27 },
];

const FUNNEL_MAX = Math.max(...STAGES.map(stage => stage.count));

/** Accent colour map mirrored from the real KpiCard value treatment. */
const KPI_ACCENT_CLS: Record<MockKpi['accent'], string> = {
  blue: 'text-data',
  green: 'text-positive',
  gray: 'text-ink',
};

/** Single static KPI tile mirroring the real KpiCard. */
function MockKpiCard({ kpi }: { kpi: MockKpi }) {
  return (
    <div className="border-border bg-paper flex min-w-0 flex-1 flex-col gap-1 rounded-lg border px-3 py-1.5">
      <p className="font-display text-smoke text-[11px] tracking-widest uppercase">{kpi.label}</p>
      <p className={`font-display text-lg font-bold tabular-nums ${KPI_ACCENT_CLS[kpi.accent]}`}>
        {kpi.value}
      </p>
    </div>
  );
}

/** Static company analytics dashboard mock: KPI tiles over the dark candidate stage funnel. */
export function AnalyticsMock() {
  return (
    <div className="bg-paper h-full w-full">
      <div className="flex flex-col gap-2.5 p-4">
        <div>
          <p className="font-display text-smoke text-[11px] tracking-widest uppercase">
            Market analytics
          </p>
          <h2 className="font-display text-ink text-base font-bold">Candidate demand overview</h2>
        </div>

        <div className="flex gap-3">
          {KPIS.map(kpi => (
            <MockKpiCard key={kpi.label} kpi={kpi} />
          ))}
        </div>

        <div className="border-border bg-sand text-ink flex flex-col rounded-lg border p-3">
          <h3 className="font-display text-smoke mb-2 text-[11px] font-semibold tracking-widest uppercase">
            Candidate stage funnel
          </h3>

          <div className="flex flex-col gap-1.5">
            {STAGES.map(stage => {
              const pct = Math.round((stage.count / FUNNEL_MAX) * 100);
              return (
                <div key={stage.label} className="flex items-center gap-3">
                  <span className="font-display text-smoke w-16 shrink-0 text-right text-[11px]">
                    {stage.label}
                  </span>
                  <div className="bg-paper flex-1 rounded-full">
                    <div className="h-2.5 rounded-full bg-[#3B71CA]" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-ink w-8 shrink-0 text-right text-sm font-semibold tabular-nums">
                    {stage.count}
                  </span>
                </div>
              );
            })}
          </div>

          <div className="divide-border border-border mt-2 grid grid-cols-3 divide-x border-t pt-2">
            <div className="px-2 text-center">
              <p className="text-ink text-base font-bold tabular-nums">75%</p>
              <p className="font-display text-smoke mt-0.5 text-[11px]">Saved → apply</p>
            </div>
            <div className="px-2 text-center">
              <p className="text-ink text-base font-bold tabular-nums">100%</p>
              <p className="font-display text-smoke mt-0.5 text-[11px]">Apply → interview</p>
            </div>
            <div className="px-2 text-center">
              <p className="text-ink text-base font-bold tabular-nums">67%</p>
              <p className="font-display text-smoke mt-0.5 text-[11px]">Interview → offer</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
