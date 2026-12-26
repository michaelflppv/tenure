/** @fileoverview Mobile navigation dropdown rendered beneath the top bar on small screens. */

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Link, useLocation } from 'react-router';
import { cn } from '@/lib/utils';
import { useAuth, useLogout } from '@/hooks/useAuth.ts';
import { UserRole } from '@/models/auth.ts';
import { linksForUser, CTA_PILL_CLASS, NAV_CTRL_CLASS } from './navShared';
import { NavTextLink } from './NavTextLink';

interface MobileNavMenuProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * Renders the small-screen navigation dropdown: the inline links plus auth
 * controls that adapt to the current user. Visibility is driven by the parent
 * through `isOpen`; `onClose` collapses the menu when a link or control fires.
 *
 * @param props - Mobile navigation props.
 * @param props.isOpen - Whether the dropdown is currently expanded.
 * @param props.onClose - Callback invoked to collapse the menu.
 * @returns The mobile navigation dropdown element.
 */
export function MobileNavMenu({ isOpen, onClose }: MobileNavMenuProps) {
  const reduced = useReducedMotion() ?? false;
  const { user, isLoading } = useAuth();
  const { mutate: logout } = useLogout();
  const { pathname } = useLocation();

  const links = linksForUser(user);
  const profileHref =
    user?.userRole === UserRole.Applicant ? '/applicant/profile' : '/company/profile';

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          id="mobile-nav"
          initial={{ opacity: 0, y: reduced ? 0 : -8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: reduced ? 0 : -8 }}
          transition={{ duration: reduced ? 0 : 0.2, ease: 'easeOut' }}
          className="bg-paper border-border border-b md:hidden"
        >
          <div className="flex flex-col px-6 py-4">
            {links.map(link => (
              <NavTextLink
                key={link.href}
                link={link}
                active={pathname === link.href}
                onClick={onClose}
                className="py-2.5 text-base"
              />
            ))}
            {!isLoading && (
              <div className="border-border mt-2 flex flex-col gap-3 border-t pt-4">
                {user ? (
                  <>
                    <Link
                      to={profileHref}
                      onClick={onClose}
                      className={cn(NAV_CTRL_CLASS, 'text-base')}
                    >
                      Profile
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        onClose();
                      }}
                      className={cn(NAV_CTRL_CLASS, 'text-left text-base')}
                    >
                      Log out
                    </button>
                  </>
                ) : (
                  <>
                    <Link to="/login" onClick={onClose} className={cn(NAV_CTRL_CLASS, 'text-base')}>
                      Sign in
                    </Link>
                    <Link to="/register" onClick={onClose} className={cn(CTA_PILL_CLASS, 'w-full')}>
                      Get started
                    </Link>
                  </>
                )}
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
