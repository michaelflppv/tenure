/**
 * @fileoverview Fixed top navigation bar shared across every page of the application.
 */

import { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { useAuth } from '@/hooks/useAuth.ts';
import { useEscapeKey } from '@/hooks/useEscapeKey.ts';
import { AccountMenu } from './AccountMenu';
import { MobileNavMenu } from './MobileNavMenu';
import { linksForUser, CTA_PILL_CLASS, NAV_CTRL_CLASS } from './navShared';
import { NavTextLink } from './NavTextLink';

interface TopNavBarProps {
  variant: 'transparent' | 'opaque';
}

/**
 * Fixed top navigation bar in the minimal Midday idiom: a wordmark and inline
 * links on the left, sign-in / "Get started" controls on the right, and a
 * compact dropdown menu on small screens. This component orchestrates layout
 * and shared state; the account and mobile menus are extracted siblings.
 *
 * @param props - Top navigation props.
 * @param props.variant - Transparent over the hero, opaque (hairline) elsewhere.
 * @returns The fixed top navigation element.
 */
export function TopNavBar({ variant }: TopNavBarProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(() => window.scrollY > 40);
  const { user, isLoading } = useAuth();
  const { pathname } = useLocation();

  const closeMenu = () => setIsMenuOpen(false);

  // Opaque background once the page is scrolled past the hero edge.
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close the mobile menu whenever the route changes. Adjusting state during
  // render avoids the cascading re-render an effect-based reset would trigger.
  const [menuPathname, setMenuPathname] = useState(pathname);
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
  }

  // Escape closes the mobile menu.
  useEscapeKey(() => setIsMenuOpen(false), isMenuOpen);

  const isTransparentMode = variant === 'transparent' && !isScrolled && !isMenuOpen;
  const links = linksForUser(user);

  return (
    <nav
      className={cn(
        'fixed inset-x-0 top-0 z-50 flex flex-col transition-colors duration-300',
        isTransparentMode
          ? 'bg-transparent'
          : 'bg-canvas/95 border-border border-b backdrop-blur-md',
      )}
      style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
    >
      <div
        className="flex w-full items-center justify-between gap-6 px-6 sm:px-10"
        style={{ height: 'var(--nav-height)' }}
      >
        {/* Left — wordmark + inline links */}
        <div className="flex items-center gap-8">
          <Link
            to="/"
            onClick={closeMenu}
            className={cn(
              'font-display text-foreground text-base font-bold tracking-tight transition-opacity duration-200 hover:opacity-70',
              FOCUS_RING_CLS,
            )}
          >
            Tenure
          </Link>
          <div className="hidden items-center gap-7 md:flex">
            {!user && (
              <Link
                to="/applicant"
                className={cn(
                  'border-border text-ink hover:bg-sand rounded-full border px-3.5 py-1 text-xs font-semibold transition-colors duration-200',
                  FOCUS_RING_CLS,
                )}
              >
                Browse Jobs
              </Link>
            )}
            {links
              .filter(link => link.name !== 'Browse Jobs')
              .map(link => (
                <NavTextLink key={link.href} link={link} active={pathname === link.href} />
              ))}
          </div>
        </div>

        {/* Right — auth controls (desktop) + menu toggle (mobile) */}
        <div className="flex items-center gap-5">
          {!isLoading &&
            (user ? (
              /* Authed — consolidated account icon with a Profile / Log out menu */
              <AccountMenu />
            ) : (
              <div className="hidden items-center gap-5 md:flex">
                <Link to="/login" className={NAV_CTRL_CLASS}>
                  Sign in
                </Link>
                <Link to="/register" className={CTA_PILL_CLASS}>
                  Get started
                </Link>
              </div>
            ))}

          {/* Mobile menu toggle — hamburger that morphs to a close mark. */}
          <button
            type="button"
            aria-expanded={isMenuOpen}
            aria-controls="mobile-nav"
            aria-label="Toggle menu"
            onClick={() => setIsMenuOpen(prev => !prev)}
            className={cn('flex h-8 w-8 items-center justify-center md:hidden', FOCUS_RING_CLS)}
          >
            <span className="relative block h-3 w-5" aria-hidden="true">
              <span
                className={cn(
                  'bg-ink absolute left-0 block h-px w-5 transition-transform duration-200',
                  isMenuOpen ? 'top-1.5 rotate-45' : 'top-0.5',
                )}
              />
              <span
                className={cn(
                  'bg-ink absolute left-0 block h-px w-5 transition-transform duration-200',
                  isMenuOpen ? 'top-1.5 -rotate-45' : 'top-[9px]',
                )}
              />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile dropdown menu */}
      <MobileNavMenu isOpen={isMenuOpen} onClose={closeMenu} />
    </nav>
  );
}
