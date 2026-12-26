/**
 * https://dev.to/ra1nbow1/building-reliable-protected-routes-with-react-router-v7-1ka0
 */

import { useEffect } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '@/hooks/useAuth.ts';
import { useHasCompletedPlanChoice } from '@/hooks/useCheckout.ts';
import { useBoardStore } from '@/store/boardStore.ts';
import { UserRole } from '@/models/auth.ts';

interface PrivateRouteProps {
  allowedRoles?: UserRole[];
}

export const PrivateRoute: React.FC<PrivateRouteProps> = ({ allowedRoles }) => {
  const { user, isLoading } = useAuth();
  const location = useLocation();
  const openAuthPrompt = useBoardStore(s => s.openAuthPrompt);
  const { hasCompletedPlanChoice, isLoading: isPlanChoiceLoading } =
    useHasCompletedPlanChoice(!!user);

  // Guests get the global sign-in / create-account prompt instead of a bare
  // redirect to the login form, then land on the public landing page.
  const isGuest = !isLoading && !user;
  useEffect(() => {
    if (isGuest) openAuthPrompt();
  }, [isGuest, openAuthPrompt]);

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  // Authenticated but wrong role: send users to their own workspace home rather
  // than the login form.
  if (allowedRoles && !allowedRoles.includes(user.userRole)) {
    const home = user.userRole === UserRole.Applicant ? '/applicant' : '/company/profile';
    return <Navigate to={home} replace />;
  }

  // Mandatory plan-choice gate: every account must land on /choose-plan once
  // before reaching any other private route.
  if (location.pathname !== '/payment-success') {
    if (isPlanChoiceLoading) {
      return <div>Loading...</div>;
    }
    if (!hasCompletedPlanChoice) {
      return <Navigate to="/choose-plan" replace />;
    }
  }

  return <Outlet />;
};
