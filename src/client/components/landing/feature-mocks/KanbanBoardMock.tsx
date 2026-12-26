/** @fileoverview Static, presentational recreation of the applicant Kanban job board for the landing page. */

interface MockCard {
  title: string;
  company: string;
  meta: string;
  salary: string;
}

interface MockColumn {
  label: string;
  cards: MockCard[];
}

const COLUMNS: MockColumn[] = [
  {
    label: 'Saved',
    cards: [
      {
        title: 'Senior Product Designer',
        company: 'Northwind Studio',
        meta: 'Copenhagen, Denmark · Full-time · Hybrid',
        salary: '€75k–95k',
      },
      {
        title: 'Frontend Engineer',
        company: 'Lumen Labs',
        meta: 'Berlin, Germany · Full-time · Remote',
        salary: '€80k–105k',
      },
    ],
  },
  {
    label: 'Applied',
    cards: [
      {
        title: 'Staff Software Engineer',
        company: 'Helsing',
        meta: 'Munich, Germany · Full-time · Hybrid',
        salary: '€110k–140k',
      },
      {
        title: 'Product Manager',
        company: 'Aiven',
        meta: 'Stockholm, Sweden · Full-time · On-site',
        salary: '€90k–120k',
      },
    ],
  },
  {
    label: 'Interview',
    cards: [
      {
        title: 'Engineering Manager',
        company: 'Pleo',
        meta: 'Amsterdam, Netherlands · Full-time · Hybrid',
        salary: '€130k–160k',
      },
      {
        title: 'Backend Engineer',
        company: 'Wise',
        meta: 'London, United Kingdom · Full-time · Remote',
        salary: '£110k–150k',
      },
    ],
  },
  {
    label: 'Offer',
    cards: [
      {
        title: 'Platform Engineer',
        company: 'Spotify',
        meta: 'Stockholm, Sweden · Full-time · Hybrid',
        salary: '€100k–130k',
      },
    ],
  },
];

/** Card title treatment mirrored from the real KanbanCard. */
const CARD_TITLE_CLS = 'font-display text-sm leading-tight font-semibold text-ink';
/** Company subtitle treatment mirrored from the real KanbanCard. */
const CARD_SUBTITLE_CLS = 'text-xs text-smoke';
/** Categorical spec line treatment mirrored from the real KanbanCard. */
const CARD_SPEC_CLS = 'text-[11px] leading-snug text-smoke';
/** Emphasised salary row treatment mirrored from the real KanbanCard. */
const CARD_SALARY_CLS =
  'mt-2 border-t border-border pt-2 text-xs font-semibold text-ink tabular-nums';

/** Single static application card mirroring the real draggable KanbanCard. */
function MockKanbanCard({ card }: { card: MockCard }) {
  return (
    <div className="border-border bg-paper flex flex-col gap-1 rounded-lg border p-3">
      <p className={CARD_TITLE_CLS}>{card.title}</p>
      <p className={CARD_SUBTITLE_CLS}>{card.company}</p>
      <p className={CARD_SPEC_CLS}>{card.meta}</p>
      <p className={CARD_SALARY_CLS}>{card.salary}</p>
    </div>
  );
}

/** Static applicant Kanban board mock: four stage columns of compact application cards. */
export function KanbanBoardMock() {
  return (
    <div className="bg-paper h-full w-full">
      <div className="flex flex-col p-6">
        <div className="border-border flex shrink-0 items-baseline justify-between border-b pb-3">
          <h2 className="font-display text-ink text-sm font-semibold tracking-wide">My Board</h2>
          <span className="font-display text-smoke text-[11px] tracking-widest uppercase">
            7 applications
          </span>
        </div>

        <div className="mt-3 flex gap-3">
          {COLUMNS.map(column => (
            <div key={column.label} className="flex flex-1 flex-col">
              <div className="border-border flex items-center justify-between border-b px-1 pb-2">
                <h3 className="font-display text-ink text-[11px] font-semibold tracking-widest uppercase">
                  {column.label}
                </h3>
                <span className="font-display border-border text-smoke rounded-full border px-1.5 py-0.5 text-[11px] font-medium tabular-nums">
                  {column.cards.length}
                </span>
              </div>

              <div className="border-border bg-sand mt-2 flex flex-col gap-2 rounded-lg border p-2">
                {column.cards.map(card => (
                  <MockKanbanCard key={card.title} card={card} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
