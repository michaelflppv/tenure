import type { CompanyFunnelData } from '../api/analytics';
import InfoTooltip from './InfoTooltip';

interface StageFunnelProps {
  data: CompanyFunnelData;
}

const STAGES = [
  { key: 'saved', label: 'Saved' },
  { key: 'applied', label: 'Applied' },
  { key: 'interview', label: 'Interview' },
  { key: 'offer', label: 'Offer' },
] as const;

export default function StageFunnel({ data }: StageFunnelProps) {
  const max = Math.max(data.saved, data.applied, data.interview, data.offer, 1);
  const total = data.saved + data.applied + data.interview + data.offer;
  const dropOffRate = total > 0 ? Math.round((data.saved / total) * 100) : 0;

  return (
    <div className="border-border bg-paper text-ink rounded-lg border p-6">
      <h3 className="font-display text-smoke mb-5 text-sm font-semibold tracking-widest uppercase">
        Candidate stage funnel
      </h3>

      <div className="flex flex-col gap-4">
        {STAGES.map(({ key, label }) => {
          const count = data[key];
          const pct = Math.round((count / max) * 100);
          return (
            <div key={key} className="flex items-center gap-3">
              <span className="font-display text-smoke w-16 shrink-0 text-right text-xs">
                {label}
              </span>
              <div className="bg-sand flex-1 rounded-full">
                <div
                  className="bg-data h-5 rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
              <span className="text-ink w-10 shrink-0 text-right text-sm font-semibold tabular-nums">
                {count}
              </span>
            </div>
          );
        })}
      </div>

      <div className="divide-border border-border mt-6 grid grid-cols-4 divide-x border-t pt-4">
        <div className="px-4 text-center">
          <p className="text-ink text-xl font-bold tabular-nums">{data.trackToApply}%</p>
          <InfoTooltip content="The percentage of tracked candidates ('Saved' stage or beyond) who moved forward to the 'Applied' stage (or beyond).">
            <p className="font-display text-smoke text-xs">Saved to apply</p>
          </InfoTooltip>
        </div>
        <div className="px-4 text-center">
          <p className="text-ink text-xl font-bold tabular-nums">{data.applyToInterview}%</p>
          <InfoTooltip content="The percentage of 'Applied' candidates who were advanced to the 'Interview' stage or beyond.">
            <p className="font-display text-smoke text-xs">Apply to interview</p>
          </InfoTooltip>
        </div>
        <div className="px-4 text-center">
          <p className="text-ink text-xl font-bold tabular-nums">{data.interviewToOffer}%</p>
          <InfoTooltip content="The percentage of 'Interview' candidates who were extended an 'Offer'.">
            <p className="font-display text-smoke text-xs">Interview to offer</p>
          </InfoTooltip>
        </div>
        <div className="px-4 text-center">
          <p className="text-ink text-xl font-bold tabular-nums">{dropOffRate}%</p>
          <InfoTooltip
            content="Candidates who saved this posting but took no further action. A high drop-off may indicate low role fit or missing information in the job description."
            className="mt-0.5"
          >
            <p className="font-display text-smoke text-xs">Drop-off rate</p>
          </InfoTooltip>
        </div>
      </div>
    </div>
  );
}
