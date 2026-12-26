/** @fileoverview Static, presentational recreation of the company incoming-applications pipeline for the landing page. */

type Stage = 'New' | 'Reviewing' | 'Interview' | 'Offer';

interface MockApplication {
  name: string;
  role: string;
  stage: Stage;
  applied: string;
}

interface MockFilter {
  label: string;
  count: number;
}

const FILTERS: MockFilter[] = [
  { label: 'All', count: 24 },
  { label: 'New', count: 6 },
  { label: 'Reviewing', count: 9 },
  { label: 'Interview', count: 5 },
];

const APPLICATIONS: MockApplication[] = [
  { name: 'Elias Nordmann', role: 'Senior Product Designer', stage: 'New', applied: 'Jun 24' },
  { name: 'Sofia Lindqvist', role: 'Frontend Engineer', stage: 'Reviewing', applied: 'Jun 23' },
  { name: 'Mathis Berger', role: 'Engineering Manager', stage: 'Interview', applied: 'Jun 21' },
  { name: 'Anneke de Vries', role: 'Platform Engineer', stage: 'Offer', applied: 'Jun 19' },
];

/** Per-stage chip treatment keyed by pipeline stage. */
const STAGE_CHIP_CLS: Record<Stage, string> = {
  New: 'bg-[#3B71CA]/10 text-[#3B71CA]',
  Reviewing: 'bg-sand text-smoke',
  Interview: 'bg-[#3B71CA]/10 text-[#3B71CA]',
  Offer: 'bg-charcoal text-paper',
};

/** Returns two-letter initials from a full name, mirroring the real avatar fallback. */
function initials(name: string): string {
  const parts = name.split(' ');
  return `${parts[0]?.charAt(0) ?? ''}${parts[1]?.charAt(0) ?? ''}`.toUpperCase();
}

/** Single static incoming-application row mirroring the real IncomingApplicationRow. */
function MockApplicationRow({ item }: { item: MockApplication }) {
  return (
    <div className="border-border bg-paper flex items-center gap-3 rounded-lg border px-3 py-2.5">
      <div className="font-display bg-sand text-ink flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold">
        {initials(item.name)}
      </div>

      <div className="min-w-0 flex-1">
        <p className="font-display text-ink truncate text-sm font-medium">{item.name}</p>
        <p className="text-smoke truncate text-xs">{item.role}</p>
      </div>

      <span
        className={`font-display shrink-0 rounded-full px-2 py-0.5 text-[11px] font-medium tracking-wide ${STAGE_CHIP_CLS[item.stage]}`}
      >
        {item.stage}
      </span>

      <span className="text-smoke w-12 shrink-0 text-right text-[11px] tabular-nums">
        {item.applied}
      </span>
    </div>
  );
}

/** Static company applications-pipeline mock: a filter bar over four incoming-application rows. */
export function ApplicationsPipelineMock() {
  return (
    <div className="bg-paper h-full w-full">
      <div className="flex flex-col p-6">
        {/* Header */}
        <div className="border-border flex shrink-0 items-baseline justify-between border-b pb-3">
          <h2 className="font-display text-ink text-sm font-semibold tracking-wide">
            Incoming Applications
          </h2>
          <span className="font-display text-smoke text-[11px] tracking-widest uppercase">
            24 applicants
          </span>
        </div>

        {/* Filter bar */}
        <div className="mt-3 flex shrink-0 flex-wrap items-center gap-1.5">
          {FILTERS.map((filter, index) => {
            const active = index === 1;
            return (
              <span
                key={filter.label}
                className={
                  active
                    ? 'font-display bg-charcoal text-paper rounded-full px-2.5 py-1 text-[11px] font-medium'
                    : 'font-display border-border text-smoke rounded-full border px-2.5 py-1 text-[11px] font-medium'
                }
              >
                {filter.label}
                <span
                  className={
                    active
                      ? 'text-paper/70 ml-1.5 tabular-nums'
                      : 'text-smoke/70 ml-1.5 tabular-nums'
                  }
                >
                  {filter.count}
                </span>
              </span>
            );
          })}
        </div>

        {/* Column header */}
        <div className="border-border mt-3 flex shrink-0 items-center gap-3 border-b px-3 pb-2">
          <span className="font-display text-smoke w-8 shrink-0 text-[11px] tracking-widest uppercase">
            #
          </span>
          <span className="font-display text-smoke flex-1 text-[11px] tracking-widest uppercase">
            Applicant
          </span>
          <span className="font-display text-smoke shrink-0 text-[11px] tracking-widest uppercase">
            Stage
          </span>
          <span className="font-display text-smoke w-12 shrink-0 text-right text-[11px] tracking-widest uppercase">
            Applied
          </span>
        </div>

        {/* Rows */}
        <div className="mt-2 flex flex-col gap-2">
          {APPLICATIONS.map(item => (
            <MockApplicationRow key={item.name} item={item} />
          ))}
        </div>
      </div>
    </div>
  );
}
