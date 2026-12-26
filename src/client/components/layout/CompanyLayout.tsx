/**
 * @fileoverview Company route shell: minimal top bar, company header, primary tab nav, and outlet.
 */

import { useState } from 'react';
import { Link, Outlet } from 'react-router';
import { useAuth, useLogout } from '@/hooks/useAuth';
import { isCompanyProfile } from '@/models/auth';
import CompanyHeader from '@/components/company/CompanyHeader';
import EditCompanyProfileModal from '@/components/EditCompanyProfileModal';
import { CompanyTabBar } from '@/components/company/CompanyTabBar';

const TOP_CONTROL_CLS =
  'cursor-pointer font-display text-sm tracking-tight text-smoke transition-colors duration-200 hover:text-ink';

/**
 * Layout element for every authenticated `/company/*` route.
 *
 * @returns The company shell wrapping the active section via Outlet.
 */
export function CompanyLayout() {
  const { user } = useAuth();
  const { mutate: logout } = useLogout();
  const [isEditOpen, setIsEditOpen] = useState(false);

  const profile = user && isCompanyProfile(user.profile) ? user.profile : undefined;

  return (
    <div className="bg-canvas flex min-h-screen flex-col">
      {/* Minimal top bar — general destinations only */}
      <header
        className="border-border bg-canvas/95 fixed inset-x-0 top-0 z-50 border-b backdrop-blur-md"
        style={{ paddingTop: 'env(safe-area-inset-top, 0px)' }}
      >
        <div
          className="flex w-full items-center justify-between px-6 sm:px-10"
          style={{ height: 'var(--nav-height)' }}
        >
          <Link
            to="/"
            className="font-display text-foreground text-base font-bold tracking-tight transition-opacity duration-200 hover:opacity-70"
          >
            Tenure
          </Link>
          <button type="button" onClick={() => logout()} className={TOP_CONTROL_CLS}>
            Log out
          </button>
        </div>
      </header>

      <main
        className="grow"
        style={{ paddingTop: 'calc(var(--nav-height) + 16px + env(safe-area-inset-top, 0px))' }}
      >
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-4 px-6 pb-12">
          {profile && (
            <>
              <CompanyHeader profile={profile} isOwner onEditClick={() => setIsEditOpen(true)} />
              <CompanyTabBar />
            </>
          )}
          <Outlet />
        </div>
      </main>

      {isEditOpen && profile && (
        <EditCompanyProfileModal profile={profile} onClose={() => setIsEditOpen(false)} />
      )}
    </div>
  );
}
