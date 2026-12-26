/**
 * @fileoverview Router-driven primary navigation tabs for the company shell.
 */

import { NavLink, useNavigate } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PRIMARY_BTN_CLS } from './types';

interface CompanyTab {
  label: string;
  to: string;
}

const TABS: CompanyTab[] = [
  { label: 'Overview', to: '/company/profile' },
  { label: 'Postings', to: '/company/postings' },
  { label: 'Analytics', to: '/company/analytics' },
  { label: 'Subscription', to: '/company/subscription' },
];

/**
 * Lower tab bar rendered under the company header.
 *
 * @returns The company section navigation bar.
 */
export function CompanyTabBar() {
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  return (
    <div className="border-border flex flex-wrap items-end justify-between gap-3 border-b">
      <nav className="flex items-center gap-1" aria-label="Company sections">
        {TABS.map(tab => (
          <NavLink
            key={tab.to}
            to={tab.to}
            end
            className={({ isActive }) =>
              cn(
                'font-display relative px-3 py-2.5 text-xs font-medium tracking-wide uppercase transition-colors',
                isActive ? 'text-charcoal' : 'text-smoke hover:text-ink',
                FOCUS_RING_CLS,
              )
            }
          >
            {({ isActive }) => (
              <>
                {tab.label}
                {isActive && (
                  <motion.span
                    layoutId="company-tab-underline"
                    className="bg-charcoal absolute inset-x-0 -bottom-px h-0.5"
                    transition={
                      reduceMotion
                        ? { duration: 0 }
                        : { type: 'spring', stiffness: 380, damping: 32 }
                    }
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <button
        type="button"
        onClick={() => navigate('/create-job-posting')}
        className={cn(PRIMARY_BTN_CLS, 'bg-charcoal hover:bg-charcoal/90 mb-2 rounded-full')}
      >
        New posting
      </button>
    </div>
  );
}
