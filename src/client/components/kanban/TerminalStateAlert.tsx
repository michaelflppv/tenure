/** @fileoverview Applicant-side "Recruiter Update" alert shown when an application
 * reaches a terminal company stage (offer, withdrawn, or rejected).
 * */

import { ApplicationStage } from '@/models/application';
import { SectionLabel } from './detail/primitives';

/** Visual and copy configuration for a single terminal-stage alert variant. */
interface TerminalVariant {
  wrapperCls: string;
  title: string;
  titleCls: string;
  body?: (companyName: string) => string;
  bodyCls: string;
  contactCls: string;
  linkCls: string;
  contactFallback: string;
}

/**
 * Maps each terminal company stage to its alert appearance and copy. Keys cover
 * the offer, withdrawn, and rejected stages; any other stage renders nothing.
 */
const TERMINAL_VARIANTS: Record<string, TerminalVariant> = {
  [ApplicationStage.Offer]: {
    wrapperCls: 'rounded-lg border border-green-200 bg-green-50 p-5',
    title: 'Offer Extended',
    titleCls: 'mb-1 font-semibold text-green-700',
    body: companyName => `Congratulations! ${companyName} has extended you an offer.`,
    bodyCls: 'mt-1 text-sm text-green-700',
    contactCls: 'mt-2 text-xs text-green-700',
    linkCls: 'underline underline-offset-2',
    contactFallback: 'Contact the company for next steps.',
  },
  Withdrawn: {
    wrapperCls: 'rounded-lg border border-amber-200 bg-amber-50 p-5',
    title: 'Application Withdrawn',
    titleCls: 'mb-1 font-semibold text-amber-700',
    body: companyName => `${companyName} has withdrawn this application from consideration.`,
    bodyCls: 'mt-1 text-sm text-amber-700',
    contactCls: 'mt-2 text-xs text-amber-700',
    linkCls: 'underline underline-offset-2',
    contactFallback: 'Contact the company for more information.',
  },
  [ApplicationStage.Rejected]: {
    wrapperCls: 'rounded-lg border border-red-200 bg-red-50 p-5',
    title: 'Application Not Moving Forward',
    titleCls: 'mb-1 font-semibold text-red-700',
    bodyCls: 'mt-1 text-sm text-red-700',
    contactCls: 'mt-2 text-xs text-red-700',
    linkCls: 'underline underline-offset-2',
    contactFallback: 'Contact the company for more information.',
  },
};

/**
 * Renders the applicant-facing "Recruiter Update" alert for a terminal company
 * stage. Returns null for non-terminal stages so callers can render it
 * unconditionally.
 *
 * @param stage              - The current company stage driving the variant.
 * @param companyName        - Company name interpolated into the alert copy.
 * @param companyContactEmail - Optional contact email; controls the contact line.
 */
export function TerminalStateAlert({
  stage,
  companyName,
  companyContactEmail,
}: {
  stage?: string;
  companyName: string;
  companyContactEmail?: string;
}) {
  const variant = stage ? TERMINAL_VARIANTS[stage] : undefined;
  if (!variant) return null;

  return (
    <section>
      <SectionLabel>Recruiter Update</SectionLabel>
      <div className={variant.wrapperCls}>
        <p className={variant.titleCls}>{variant.title}</p>
        {variant.body && <p className={variant.bodyCls}>{variant.body(companyName)}</p>}
        {companyContactEmail ? (
          <p className={variant.contactCls}>
            Contact:{' '}
            <a href={`mailto:${companyContactEmail}`} className={variant.linkCls}>
              {companyContactEmail}
            </a>
          </p>
        ) : (
          <p className={variant.contactCls}>{variant.contactFallback}</p>
        )}
      </div>
    </section>
  );
}
