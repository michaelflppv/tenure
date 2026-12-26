/**
 * @fileoverview Shared layout shell for all application routes.
 *
 * @module layout/RootLayout
 */

import { Outlet } from 'react-router';
import { TopNavBar } from './TopNavBar';

export function RootLayout() {
  return (
    <div className="bg-canvas flex min-h-screen flex-col">
      <TopNavBar variant="opaque" />
      <main
        className="flex-grow"
        style={{ paddingTop: 'calc(var(--nav-height) + 16px + env(safe-area-inset-top, 0px))' }}
      >
        <Outlet />
      </main>
    </div>
  );
}
