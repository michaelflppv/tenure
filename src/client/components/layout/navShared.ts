/** @fileoverview Shared top-navigation primitives (links, helpers, and control styling) used by the top bar and its menus. */

import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { UserRole } from '@/models/auth.ts';
import type { User } from '@/models/auth.ts';

export interface NavLink {
  name: string;
  href: string;
}

const GUEST_LINKS: NavLink[] = [
  { name: 'Browse Jobs', href: '/applicant' },
  { name: 'Features', href: '/#features' },
  { name: 'Pricing', href: '/#pricing' },
];

const APPLICANT_LINKS: NavLink[] = [
  { name: 'Board', href: '/applicant' },
  { name: 'Compare', href: '/applicant/compare' },
  { name: 'Subscription', href: '/applicant/subscription' },
];

const COMPANY_LINKS: NavLink[] = [
  { name: 'Job Postings', href: '/company/postings' },
  { name: 'Analytics', href: '/company/analytics' },
  { name: 'Subscription', href: '/company/subscription' },
];

/** Charcoal pill used for the primary "Get started" call to action. */
export const CTA_PILL_CLASS = cn(
  'bg-charcoal inline-flex items-center justify-center rounded-full px-4 py-1.5 text-sm font-medium text-white transition-opacity duration-200 hover:opacity-90',
  FOCUS_RING_CLS,
);

/** Minimal control styling shared by the "Sign in" / "Profile" / "Log out" controls. */
export const NAV_CTRL_CLASS = cn(
  'font-display text-smoke hover:text-ink cursor-pointer text-sm tracking-tight transition-colors duration-200',
  FOCUS_RING_CLS,
);

/** Returns the inline links appropriate for the current auth state. */
export function linksForUser(user: User | null | undefined): NavLink[] {
  if (!user) return GUEST_LINKS;
  return user.userRole === UserRole.Applicant ? APPLICANT_LINKS : COMPANY_LINKS;
}
