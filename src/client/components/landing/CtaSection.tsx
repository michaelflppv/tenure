/**
 * @fileoverview Final call-to-action section for the Tenure public landing page.
 *
 * @module landing/components/CtaSection
 */

import { Link } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { FOCUS_RING_CLS } from '@/lib/utils';
import { EASING_STANDARD, SECTION_LABEL_CLS } from '@/components/landing/types.ts';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/models/auth';
import { LANDING_HREFS, resolveLandingHref } from '@/components/landing/routes';

/** Charcoal interactive accent used for the closing call-to-action emphasis. */
const ACCENT = '#18181b';

type CtaRowProps = {
  /** Small accent eyebrow identifying the audience. */
  eyebrow: string;
  /** One-line value proposition shown above the link. */
  line: string;
  /** Visible link label (without brackets or arrow). */
  label: string;
  /** Auth-resolved destination. */
  href: string;
};

/**
 * One audience entry point in the closing call-to-action: an accent eyebrow, a
 * value line, and a prominent text link whose accent underline sweeps in and
 * arrow nudges forward on hover.
 *
 * @param props - Eyebrow, value line, link label, and destination href.
 * @returns The audience call-to-action row element.
 */
function CtaRow({ eyebrow, line, label, href }: CtaRowProps) {
  return (
    <Link to={href} className={`group block ${FOCUS_RING_CLS}`} aria-label={`${label} — ${line}`}>
      <p
        className="font-display mb-2 text-xs font-semibold tracking-[0.25em] uppercase"
        style={{ color: ACCENT }}
      >
        {eyebrow}
      </p>
      <p className="font-display text-ink mb-5 text-lg leading-snug sm:text-xl">{line}</p>
      <span className="font-display text-ink inline-flex items-center gap-2 text-xs tracking-widest uppercase">
        <span className="relative pb-1">
          {label}
          <span
            aria-hidden="true"
            className="absolute bottom-0 left-0 h-px w-full origin-left scale-x-0 transition-transform duration-300 ease-out group-hover:scale-x-100 motion-reduce:transition-none"
            style={{ background: ACCENT }}
          />
        </span>
        <span
          aria-hidden="true"
          className="transition-transform duration-300 ease-out group-hover:translate-x-1 motion-reduce:transition-none"
          style={{ color: ACCENT }}
        >
          →
        </span>
      </span>
    </Link>
  );
}

/**
 * Closing call-to-action section for the Tenure public landing page. A bold
 * display headline and supporting line on the left, and the two audience
 * registration paths as structured CTA rows on the right.
 *
 * @returns The final landing call-to-action section.
 */
export function CtaSection() {
  const reduced = useReducedMotion() ?? false;
  const { user } = useAuth();

  // Authenticated visitors get entry points into their own workspace instead of
  // registration paths; guests keep the two audience sign-up rows.
  const rows: CtaRowProps[] = !user
    ? [
        {
          eyebrow: 'For applicants',
          line: 'Track every application through every stage.',
          label: 'Register as applicant',
          href: resolveLandingHref(user, LANDING_HREFS.applicantRegistration),
        },
        {
          eyebrow: 'For companies',
          line: 'Hire with full pipeline visibility.',
          label: 'Register as company',
          href: resolveLandingHref(user, LANDING_HREFS.companyRegistration),
        },
      ]
    : user.userRole === UserRole.Applicant
      ? [
          {
            eyebrow: 'Your board',
            line: 'Track every application through every stage.',
            label: 'Open your board',
            href: LANDING_HREFS.applicantBoard.applicant,
          },
          {
            eyebrow: 'Your plan',
            line: 'Unlock Pro insights and unlimited tracking.',
            label: 'Manage subscription',
            href: LANDING_HREFS.applicantSubscription.applicant,
          },
        ]
      : [
          {
            eyebrow: 'Your dashboard',
            line: 'Hire with full pipeline visibility.',
            label: 'Open your dashboard',
            href: LANDING_HREFS.companyRegistration.company,
          },
          {
            eyebrow: 'Your plan',
            line: 'Upgrade for advanced hiring analytics.',
            label: 'Manage subscription',
            href: LANDING_HREFS.companySubscription.company,
          },
        ];

  return (
    <section className="relative flex min-h-[85vh] flex-col justify-center px-8 py-28 sm:px-14">
      {/* Section eyebrow */}
      <motion.p
        className={`${SECTION_LABEL_CLS} mb-12`}
        initial={{ opacity: 0, y: reduced ? 0 : 12 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: false, amount: 0.6 }}
        transition={{ duration: 0.5, ease: EASING_STANDARD }}
      >
        Get Started
      </motion.p>

      <div className="grid grid-cols-1 items-end gap-14 md:grid-cols-[1.1fr_0.9fr] md:gap-24">
        {/* Left — headline + supporting line */}
        <motion.div
          initial={{ opacity: 0, x: reduced ? 0 : -60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6, ease: EASING_STANDARD }}
        >
          <h2 className="text-ink font-serif text-5xl leading-[1.02] tracking-tight text-balance sm:text-6xl lg:text-7xl">
            Start tracking.
            <br />
            Start hiring.
          </h2>
          <p className="text-smoke mt-8 max-w-md text-sm leading-relaxed">
            One workspace for both sides of the hire. Free to start — no card required.
          </p>
        </motion.div>

        {/* Right — two audience CTA rows split by a hairline */}
        <motion.div
          initial={{ opacity: 0, x: reduced ? 0 : 60 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: false, amount: 0.3 }}
          transition={{ duration: 0.6, delay: 0.15, ease: EASING_STANDARD }}
        >
          {rows.map((row, index) => (
            <div key={row.eyebrow}>
              {index > 0 && <div className="my-8 h-px w-full" style={{ background: '#e8e8e6' }} />}
              <CtaRow {...row} />
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
