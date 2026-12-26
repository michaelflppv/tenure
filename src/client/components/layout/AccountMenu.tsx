/** @fileoverview Desktop account control: an avatar trigger with a Profile / Log out dropdown menu. */

import { useState, useRef } from 'react';
import { Link, useLocation } from 'react-router';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PersonIcon } from '@/components/ui/person-icon';
import { useAuth, useLogout } from '@/hooks/useAuth.ts';
import { UserRole, isApplicantProfile, isCompanyProfile } from '@/models/auth.ts';
import { useOutsideClick } from '@/hooks/useOutsideClick.ts';
import { useEscapeKey } from '@/hooks/useEscapeKey.ts';

/**
 * Renders the authenticated desktop account control.
 *
 * @returns The desktop account dropdown element.
 */
export function AccountMenu() {
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion() ?? false;
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const { pathname } = useLocation();

  useOutsideClick(accountRef, () => setIsAccountOpen(false), isAccountOpen);
  useEscapeKey(() => setIsAccountOpen(false), isAccountOpen);

  // Close the menu whenever the route changes. Adjusting state during render
  // avoids the cascading re-render an effect-based reset would trigger.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsAccountOpen(false);
  }

  const profileHref =
    user?.userRole === UserRole.Applicant ? '/applicant/profile' : '/company/profile';
  const profilePicture = (() => {
    const p = user?.profile;
    if (isCompanyProfile(p)) return p.logoURL;
    if (isApplicantProfile(p)) return p.profilePictureURL;
    return undefined;
  })();

  return (
    <div ref={accountRef} className="relative hidden md:block">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={isAccountOpen}
        aria-label="Account menu"
        onClick={() => setIsAccountOpen(prev => !prev)}
        className={cn(
          'flex size-8 items-center justify-center overflow-hidden rounded-full transition-opacity duration-200 hover:opacity-90',
          profilePicture ? 'bg-paper' : 'bg-charcoal text-white',
          FOCUS_RING_CLS,
        )}
      >
        {profilePicture ? (
          <img src={profilePicture} alt="" className="h-full w-full object-cover" />
        ) : (
          <PersonIcon className="size-4" />
        )}
      </button>
      <AnimatePresence>
        {isAccountOpen && (
          <motion.div
            role="menu"
            aria-label="Account"
            initial={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: reduced ? 0 : -6, scale: reduced ? 1 : 0.98 }}
            transition={{ duration: reduced ? 0 : 0.15, ease: 'easeOut' }}
            className="bg-paper border-border absolute top-[calc(100%+0.5rem)] right-0 w-44 overflow-hidden border"
          >
            <Link
              to={profileHref}
              role="menuitem"
              onClick={() => setIsAccountOpen(false)}
              className={cn(
                'text-ink hover:bg-sand block px-4 py-2.5 text-sm transition-colors',
                FOCUS_RING_CLS,
              )}
            >
              Profile
            </Link>
            <button
              type="button"
              role="menuitem"
              onClick={() => {
                setIsAccountOpen(false);
                logout();
              }}
              className={cn(
                'text-ink hover:bg-sand block w-full px-4 py-2.5 text-left text-sm transition-colors',
                FOCUS_RING_CLS,
              )}
            >
              Log out
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
