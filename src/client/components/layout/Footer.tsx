/**
 * @fileoverview Site footer for the Tenure public landing page.
 */

import { Link } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { EASING_STANDARD } from '@/components/landing/types';
import { LANDING_HREFS } from '@/components/landing/routes';
import { useAuth, useLogout } from '@/hooks/useAuth';
import { UserRole } from '@/models/auth';
import type { User } from '@/models/auth';

interface FooterLink {
  label: string;
  /** Internal route or in-page hash target. Omit for action links (use onClick). */
  href?: string;
  /** Action handler rendered as a button (e.g. Log out). */
  onClick?: () => void;
}

interface FooterColumn {
  heading: string;
  links: FooterLink[];
}

/** Product column shown to every audience. */
const PRODUCT_COLUMN: FooterColumn = {
  heading: 'Product',
  links: [
    { label: 'Features', href: '/#features' },
    { label: 'Pricing', href: '/#pricing' },
  ],
};

/**
 * Builds the footer link columns for the active audience. Guests see the two
 * audience sign-up columns plus an Account column; authenticated users see their
 * own workspace links plus profile and log out, with the opposite role dropped.
 *
 * @param user - Current authenticated user, or nullish for guests.
 * @param logout - Logout mutation trigger used by the authenticated Account column.
 * @returns The ordered footer columns for this audience.
 */
function buildColumns(user: User | null | undefined, logout: () => void): FooterColumn[] {
  if (!user) {
    return [
      PRODUCT_COLUMN,
      {
        heading: 'For applicants',
        links: [
          { label: 'Job board', href: LANDING_HREFS.applicantBoard.unauthenticated },
          { label: 'Compare roles', href: LANDING_HREFS.applicantCompare.unauthenticated },
          { label: 'AI digest', href: LANDING_HREFS.applicantRegistration.unauthenticated },
        ],
      },
      {
        heading: 'For companies',
        links: [
          { label: 'Post a job', href: LANDING_HREFS.companyRegistration.unauthenticated },
          { label: 'Applications', href: LANDING_HREFS.companyPostings.unauthenticated },
          { label: 'Analytics', href: LANDING_HREFS.companyAnalytics.unauthenticated },
        ],
      },
      {
        heading: 'Account',
        links: [
          { label: 'Log in', href: '/login' },
          { label: 'Register', href: '/register' },
        ],
      },
    ];
  }

  if (user.userRole === UserRole.Applicant) {
    return [
      PRODUCT_COLUMN,
      {
        heading: 'Your workspace',
        links: [
          { label: 'Board', href: LANDING_HREFS.applicantBoard.applicant },
          { label: 'Compare', href: LANDING_HREFS.applicantCompare.applicant },
          { label: 'Subscription', href: LANDING_HREFS.applicantSubscription.applicant },
        ],
      },
      {
        heading: 'Account',
        links: [
          { label: 'Profile', href: '/applicant/profile' },
          { label: 'Log out', onClick: logout },
        ],
      },
    ];
  }

  return [
    PRODUCT_COLUMN,
    {
      heading: 'Your workspace',
      links: [
        { label: 'Job postings', href: LANDING_HREFS.companyPostings.company },
        { label: 'Analytics', href: LANDING_HREFS.companyAnalytics.company },
        { label: 'Subscription', href: LANDING_HREFS.companySubscription.company },
      ],
    },
    {
      heading: 'Account',
      links: [
        { label: 'Profile', href: '/company/profile' },
        { label: 'Log out', onClick: logout },
      ],
    },
  ];
}

const FOOTER_LINK_CLASS =
  'mb-2.5 block font-display text-sm text-smoke transition-colors duration-200 hover:text-ink';

/** Renders an internal route, in-page hash link, or action button with shared footer styling. */
function FooterLinkItem({ link }: { link: FooterLink }) {
  if (link.onClick) {
    return (
      <button type="button" onClick={link.onClick} className={`${FOOTER_LINK_CLASS} text-left`}>
        {link.label}
      </button>
    );
  }
  if (link.href?.includes('#')) {
    return (
      <a href={link.href} className={FOOTER_LINK_CLASS}>
        {link.label}
      </a>
    );
  }
  return (
    <Link to={link.href ?? '/'} className={FOOTER_LINK_CLASS}>
      {link.label}
    </Link>
  );
}

/**
 * Site footer: a brand block with a system-status indicator, a link-column grid,
 * a large brand wordmark, and a bottom copyright bar — in the Midday idiom.
 *
 * @returns The site footer element.
 */
export function Footer() {
  const reduced = useReducedMotion() ?? false;
  const wordmarkInitial = reduced ? { opacity: 1, y: 0 } : { opacity: 0, y: 40 };
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const columns = buildColumns(user, logout);

  return (
    <footer className="border-border bg-background border-t">
      <div className="px-8 pt-16 pb-8 sm:px-14">
        <div className="flex flex-col gap-12 lg:flex-row lg:justify-between">
          {/* Brand + status */}
          <div className="flex flex-col gap-5">
            <Link
              to="/"
              className="font-display text-ink w-fit text-lg font-bold tracking-tight transition-opacity duration-200 hover:opacity-70"
            >
              Tenure
            </Link>
            <p className="text-smoke max-w-xs text-sm leading-relaxed">
              Every application, measured. One workspace for both sides of the hire.
            </p>
          </div>

          {/* Link columns */}
          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:gap-16">
            {columns.map(col => (
              <div key={col.heading}>
                <p className="font-display text-smoke mb-4 text-xs tracking-widest uppercase">
                  {col.heading}
                </p>
                {col.links.map(link => (
                  <FooterLinkItem key={col.heading + link.label} link={link} />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Large brand wordmark */}
      <motion.div
        aria-hidden="true"
        initial={wordmarkInitial}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.3 }}
        transition={{ duration: 0.8, ease: EASING_STANDARD }}
        className="overflow-hidden px-8 pt-6 pb-2 sm:px-14"
      >
        <p
          className="font-display text-ink leading-none font-bold tracking-[0.02em] select-none"
          style={{ fontSize: 'clamp(4rem, 18vw, 22rem)' }}
        >
          Tenure
        </p>
      </motion.div>

      {/* Bottom bar */}
      <div className="border-border text-smoke flex flex-col gap-2 border-t px-8 py-6 text-xs tracking-wide sm:flex-row sm:items-center sm:justify-between sm:px-14">
        <span>© 2026 Tenure · All rights reserved.</span>
        <span>Built for applicants and companies alike.</span>
      </div>
    </footer>
  );
}
