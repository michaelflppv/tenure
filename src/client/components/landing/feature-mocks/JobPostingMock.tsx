/** @fileoverview Static, presentational recreation of the company Job Posting & Import surface for the landing page. */

interface MockPosting {
  title: string;
  company: string;
  spec: string;
  salary: string;
  description: string;
  source: string;
  chips: { label: string; tone: 'active' | 'promoted' | 'imported' }[];
}

const POSTINGS: MockPosting[] = [
  {
    title: 'Senior Product Designer',
    company: 'Northwind Studio',
    spec: 'Copenhagen, Denmark · Full-time · Hybrid',
    salary: '€80k–110k',
    description:
      'Own end-to-end product design for the core workspace, partnering closely with engineering.',
    source: 'Created manually · Published Jun 24',
    chips: [
      { label: 'Active', tone: 'active' },
      { label: 'Promoted', tone: 'promoted' },
    ],
  },
  {
    title: 'Backend Engineer',
    company: 'Northwind Studio',
    spec: 'Berlin, Germany · Full-time · Remote',
    salary: '€90k–120k',
    description:
      'Design resilient services and data pipelines that power the applicant matching engine.',
    source: 'Imported from PDF · Published Jun 21',
    chips: [
      { label: 'Active', tone: 'active' },
      { label: 'Imported PDF', tone: 'imported' },
    ],
  },
];

/** Chip surface treatments mirrored from the real JobPostingCard status styles. */
const CHIP_TONE_CLS: Record<MockPosting['chips'][number]['tone'], string> = {
  active: 'bg-[#3B71CA]/10 text-[#3B71CA]',
  promoted: 'bg-charcoal text-paper',
  imported: 'bg-sand text-smoke',
};

/** Single static posting card mirroring the real JobPostingCard header and spec layout. */
function MockPostingCard({ posting }: { posting: MockPosting }) {
  return (
    <div className="border-border bg-paper flex flex-col gap-1.5 rounded-lg border p-3">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="font-display text-ink text-sm leading-tight font-semibold">
          {posting.title}
        </h3>
        {posting.chips.map(chip => (
          <span
            key={chip.label}
            className={`font-display inline-block rounded-full px-1.5 py-0.5 text-[11px] font-medium ${CHIP_TONE_CLS[chip.tone]}`}
          >
            {chip.label}
          </span>
        ))}
      </div>
      <p className="text-smoke text-xs">{posting.company}</p>
      <p className="text-smoke text-[11px] leading-snug">{posting.spec}</p>
      <p className="font-display text-ink text-xs font-semibold tabular-nums">{posting.salary}</p>
      <p className="text-smoke text-[11px] leading-snug">{posting.description}</p>
      <p className="border-border text-smoke mt-1 border-t pt-1.5 text-[11px]">{posting.source}</p>
    </div>
  );
}

/** Static company Job Posting & Import mock: a create/import row above two compact posting cards. */
export function JobPostingMock() {
  return (
    <div className="bg-sand h-full w-full">
      <div className="flex flex-col p-6">
        <div className="border-border flex items-center justify-between border-b pb-3">
          <span className="font-display text-smoke text-[11px] tracking-widest uppercase">
            Postings
          </span>
          <div className="flex items-center gap-3">
            <span className="font-display text-smoke text-xs font-medium">Import</span>
            <span className="font-display bg-charcoal text-paper inline-flex items-center rounded-full px-3 py-1.5 text-xs font-medium">
              New posting
            </span>
          </div>
        </div>

        <div className="mt-3 flex flex-col gap-3">
          {POSTINGS.map(posting => (
            <MockPostingCard key={posting.title} posting={posting} />
          ))}
        </div>
      </div>
    </div>
  );
}
