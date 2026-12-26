/**
 * @fileoverview Reusable audience tab switcher for the Tenure landing page.
 */

import { motion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { Audience } from '@/components/landing/types';

interface AudienceTabSwitcherProps {
  activeTab: Audience;
  onTabChange: (tab: Audience) => void;
  /** Framer Motion layoutId for the animated underline — must be unique per page. */
  layoutId: string;
  /** Text colour for the active tab. */
  activeColor: string;
  /** Text colour for the inactive tab. */
  inactiveColor: string;
  /** Background colour of the animated underline indicator. */
  indicatorColor: string;
  /** Extra class names applied to the wrapper (e.g. bottom-margin utility). */
  className?: string;
  /** Orientation of the tab switcher. */
  orientation?: 'horizontal' | 'vertical';
}

/** Two-tab audience switcher with an animated spring underline indicator. */
export function AudienceTabSwitcher({
  activeTab,
  onTabChange,
  layoutId,
  activeColor,
  inactiveColor,
  indicatorColor,
  className,
  orientation = 'horizontal',
}: AudienceTabSwitcherProps) {
  const isVertical = orientation === 'vertical';

  return (
    <div
      role="tablist"
      aria-label="Select audience"
      className={cn(
        isVertical ? 'flex flex-col gap-3 self-start' : 'flex gap-6 self-start',
        className,
      )}
    >
      {Object.values(Audience).map(tab => (
        <button
          key={tab}
          type="button"
          role="tab"
          aria-selected={activeTab === tab}
          onClick={() => onTabChange(tab)}
          className={cn(
            'font-display relative cursor-pointer rounded-full border-0 bg-transparent text-xs tracking-[0.1em] uppercase transition-colors',
            FOCUS_RING_CLS,
            isVertical ? 'py-1 pl-4 text-left' : 'pb-1.5',
          )}
          style={{
            color: activeTab === tab ? activeColor : inactiveColor,
          }}
        >
          {tab === Audience.Applicant ? 'Applicants' : 'Companies'}
          {activeTab === tab && (
            <motion.div
              layoutId={layoutId}
              style={
                isVertical
                  ? {
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      bottom: 0,
                      width: '1px',
                      backgroundColor: indicatorColor,
                    }
                  : {
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0,
                      height: '1px',
                      backgroundColor: indicatorColor,
                    }
              }
              transition={{ type: 'spring', stiffness: 500, damping: 35 }}
            />
          )}
        </button>
      ))}
    </div>
  );
}
