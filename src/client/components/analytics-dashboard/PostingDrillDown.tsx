import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import type { PostingDrillDownData, TrendPoint } from '@/api/analytics';
import { formatMonth } from '@/utils/formatDate';
import InfoTooltip from '../InfoTooltip';

interface PostingDrillDownProps {
  data: PostingDrillDownData;
  period: string;
}

// ── Mini Funnel ───────────────────────────────────────────────────────────────

function MiniFunnel({ funnel }: { funnel: PostingDrillDownData['funnel'] }) {
  const stages = [
    { label: 'Saved', value: funnel.saved },
    { label: 'Applied', value: funnel.applied },
    { label: 'Interview', value: funnel.interview },
    { label: 'Offer', value: funnel.offer },
  ];
  const max = Math.max(...stages.map(s => s.value), 1);

  return (
    <div>
      <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">Stage funnel</p>
      <div className="flex flex-col gap-2.5">
        {stages.map(({ label, value }) => (
          <div key={label} className="flex items-center gap-2">
            <span className="text-smoke w-14 shrink-0 text-right text-xs">{label}</span>
            <div className="bg-canvas flex-1 rounded-full">
              <div
                className="bg-data h-3 rounded-full transition-all duration-500"
                style={{ width: `${Math.round((value / max) * 100)}%` }}
              />
            </div>
            <span className="text-ink w-6 shrink-0 text-right text-xs font-semibold tabular-nums">
              {value}
            </span>
          </div>
        ))}
      </div>
      <div className="border-border mt-3 grid grid-cols-3 gap-1 border-t pt-3 text-center">
        {[
          {
            label: 'Track → Apply',
            value: funnel.trackToApply,
            tooltip: "(Applied + Interview + Offer) / (Saved + Applied + Interview + Offer)",
          },
          {
            label: 'Apply → Interview',
            value: funnel.applyToInterview,
            tooltip: "(Interview + Offer) / (Applied + Interview + Offer)",
          },
          {
            label: 'Interview → Offer',
            value: funnel.interviewToOffer,
            tooltip: "Offer / (Interview + Offer)",
          },
        ].map(({ label, value, tooltip }) => (
          <div key={label} className="flex flex-col items-center">
            <p className="text-ink text-sm font-bold tabular-nums">{value}%</p>
            <InfoTooltip content={tooltip} className="flex-col gap-0.5 mt-0.5">
              <span className="font-display text-smoke text-xs tracking-widest uppercase">{label}</span>
            </InfoTooltip>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Momentum Chart ────────────────────────────────────────────────────────────

function formatLabel(date: string, period: string): string {
  if (period === '12m') {
    const [, m] = date.split('-');
    return formatMonth(new Date(2000, parseInt(m!) - 1));
  }
  const d = new Date(date);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

function MomentumChart({
  saveTrend,
  applyTrend,
  period,
}: {
  saveTrend: TrendPoint[];
  applyTrend: TrendPoint[];
  period: string;
}) {
  const combined = saveTrend.map((s, i) => ({
    date: s.date,
    label: formatLabel(s.date, period),
    saves: s.count,
    applications: applyTrend[i]?.count ?? 0,
  }));

  const tickInterval = period === '30d' ? 6 : period === '90d' ? 14 : 1;

  return (
    <div>
      <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">
        Activity momentum
      </p>
      <ResponsiveContainer width="100%" height={120}>
        <AreaChart data={combined} margin={{ top: 4, right: 4, left: -28, bottom: 0 }}>
          <defs>
            <linearGradient id="gSave" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3B71CA" stopOpacity={0.18} />
              <stop offset="95%" stopColor="#3B71CA" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="gApply" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#616161" stopOpacity={0.12} />
              <stop offset="95%" stopColor="#616161" stopOpacity={0} />
            </linearGradient>
          </defs>
          <XAxis
            dataKey="label"
            tick={{ fontSize: 9, fill: '#616161' }}
            interval={tickInterval}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 9, fill: '#616161' }}
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip
            contentStyle={{
              fontSize: 11,
              padding: '4px 8px',
              borderRadius: 8,
              border: '1px solid #e8e8e6',
            }}
            labelStyle={{ color: '#616161' }}
          />
          <Legend iconType="circle" iconSize={6} wrapperStyle={{ fontSize: 10, paddingTop: 4 }} />
          <Area
            type="monotone"
            dataKey="saves"
            name="Saves"
            stroke="#3B71CA"
            strokeWidth={1.5}
            fill="url(#gSave)"
            dot={false}
            activeDot={{ r: 3 }}
          />
          <Area
            type="monotone"
            dataKey="applications"
            name="Applications"
            stroke="#616161"
            strokeWidth={1.5}
            fill="url(#gApply)"
            dot={false}
            activeDot={{ r: 3 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

// ── Work Mode ─────────────────────────────────────────────────────────────────

function MiniWorkMode({ workMode }: { workMode: PostingDrillDownData['workMode'] }) {
  const modes = [
    { label: 'Remote', rate: workMode.remoteRate, count: workMode.remote, color: 'bg-data' },
    { label: 'Hybrid', rate: workMode.hybridRate, count: workMode.hybrid, color: 'bg-smoke' },
    { label: 'On-site', rate: workMode.onSiteRate, count: workMode.onSite, color: 'bg-[#c4c1bc]' },
  ];
  const total = workMode.remote + workMode.hybrid + workMode.onSite;

  return (
    <div>
      <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">
        <InfoTooltip content="The work arrangement preferences of candidates who interacted with this posting ('Saved' stage or beyond). Based on their broader cross-platform application behavior.">
          <span>Preferred work mode</span>
        </InfoTooltip>
      </p>
      {total === 0 ? (
        <p className="text-smoke text-xs">No candidate data yet.</p>
      ) : (
        <div className="flex flex-col gap-2.5">
          {modes.map(({ label, rate, count, color }) => (
            <div key={label}>
              <div className="mb-1 flex justify-between text-xs">
                <span className="text-smoke">{label}</span>
                <span className="text-ink font-semibold tabular-nums">
                  {rate}% <span className="text-smoke font-normal">({count})</span>
                </span>
              </div>
              <div className="bg-canvas h-2 w-full rounded-full">
                <div
                  className={`h-2 rounded-full transition-all duration-500 ${color}`}
                  style={{ width: `${rate}%` }}
                />
              </div>
            </div>
          ))}
          <p className="text-smoke mt-1 text-right text-xs">
            {total} interaction{total !== 1 ? 's' : ''} total
          </p>
        </div>
      )}
    </div>
  );
}

// ── Salary Benchmark ─────────────────────────────────────────────────────────

function SalaryBenchmark({ benchmark }: { benchmark: PostingDrillDownData['salaryBenchmark'] }) {
  const labelConfig = {
    below: {
      text: 'Below market',
      bg: 'bg-negative-surface',
      border: 'border-negative/30',
      dot: 'bg-negative',
      textColor: 'text-negative',
    },
    competitive: {
      text: 'Competitive',
      bg: 'bg-positive-surface',
      border: 'border-positive/30',
      dot: 'bg-positive',
      textColor: 'text-positive',
    },
    above: {
      text: 'Above market',
      bg: 'bg-positive-surface',
      border: 'border-positive/30',
      dot: 'bg-positive',
      textColor: 'text-positive',
    },
    unknown: {
      text: 'No data',
      bg: 'bg-sand',
      border: 'border-border',
      dot: 'bg-smoke',
      textColor: 'text-smoke',
    },
  };

  const fmt = (n: number) => (n >= 1000 ? `${(n / 1000).toFixed(0)}k` : String(n));

  const cfg = labelConfig[benchmark.label];
  const period = benchmark.salaryPeriod ? ` / ${benchmark.salaryPeriod.toLowerCase()}` : '';
  const currency = benchmark.currency ?? '';

  return (
    <div>
      <p className="font-display text-smoke mb-3 text-xs tracking-widest uppercase">
        <InfoTooltip content="Compares the midpoint salary of this posting against the market median of comparable active postings on the platform sharing the same job field, seniority level, and salary period.">
          <span>Salary benchmark</span>
        </InfoTooltip>
      </p>

      {!benchmark.hasBenchmark ? (
        <div className="flex flex-col gap-2">
          <div className={`rounded-lg border px-3 py-2 text-xs ${cfg.bg} ${cfg.border}`}>
            <span className={`font-medium ${cfg.textColor}`}>{cfg.text}</span>
            {benchmark.yourSalary === null && (
              <p className="text-smoke mt-0.5">No salary set on this posting.</p>
            )}
            {benchmark.yourSalary !== null && benchmark.sampleSize < 3 && (
              <p className="text-smoke mt-0.5">
                Not enough comparable postings ({benchmark.sampleSize} found, need 3+).
              </p>
            )}
            {benchmark.yourSalary === null && benchmark.sampleSize === 0 && (
              <p className="text-smoke mt-0.5">
                Set salary, Job Field & Seniority Level to enable.
              </p>
            )}
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {/* Label badge */}
          <div
            className={`font-display inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${cfg.bg} ${cfg.border} ${cfg.textColor}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${cfg.dot}`} />
            {cfg.text}
            {benchmark.differencePercent !== null && (
              <span className="font-normal tabular-nums">
                ({benchmark.differencePercent > 0 ? '+' : ''}
                {benchmark.differencePercent}%)
              </span>
            )}
          </div>

          {/* Numbers */}
          <div className="grid grid-cols-2 gap-2">
            <div className="border-border bg-paper rounded-lg border px-3 py-2 text-center">
              <p className="text-ink text-sm font-bold tabular-nums">
                {currency} {fmt(benchmark.yourSalary!)}
                {period}
              </p>
              <p className="text-smoke text-xs">This posting</p>
            </div>
            <div className="border-border bg-paper rounded-lg border px-3 py-2 text-center">
              <p className="text-smoke text-sm font-bold tabular-nums">
                {currency} {fmt(benchmark.marketMedian!)}
                {period}
              </p>
              <p className="text-smoke text-xs">Market median</p>
            </div>
          </div>

          <p className="text-smoke text-right text-xs">
            Based on {benchmark.sampleSize} comparable posting
            {benchmark.sampleSize !== 1 ? 's' : ''}
          </p>
        </div>
      )}
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────

export default function PostingDrillDown({ data, period }: PostingDrillDownProps) {
  return (
    <div className="bg-sand grid grid-cols-4 gap-6 px-6 py-5">
      <MiniFunnel funnel={data.funnel} />
      <MomentumChart saveTrend={data.saveTrend} applyTrend={data.applyTrend} period={period} />
      <MiniWorkMode workMode={data.workMode} />
      <SalaryBenchmark benchmark={data.salaryBenchmark} />
    </div>
  );
}
