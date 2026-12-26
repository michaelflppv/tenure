/**
 * @fileoverview Catch-all 404 route rendered for any URL the router cannot
 * match.
 */

import { Link } from 'react-router';

import { AuthPageShell } from '@/components/auth/AuthPageShell';
import { SUBMIT_BTN_CLS } from '@/components/auth/AuthShared';

/**
 * Renders the not-found route: the shared branded shell (with its top navigation)
 * plus a primary link back to the landing page.
 *
 * @returns The 404 route element.
 */
export default function NotFoundPage() {
  return (
    <AuthPageShell
      eyebrow="Error 404"
      title="Page not found"
      subtitle="The page you're looking for doesn't exist or may have moved."
    >
      <Link to="/" className={SUBMIT_BTN_CLS}>
        Return home
      </Link>
    </AuthPageShell>
  );
}
