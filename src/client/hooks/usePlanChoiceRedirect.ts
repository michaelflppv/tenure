/**
 * @fileoverview Redirects to /choose-plan once the caller's plan-choice
 * status resolves to incomplete.
 */

import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import type { User } from '@/models/auth';

export function usePlanChoiceRedirect(
  user: User | undefined,
  hasCompletedPlanChoice: boolean,
  isPlanChoiceLoading: boolean,
) {
  const navigate = useNavigate();
  useEffect(() => {
    if (user && !isPlanChoiceLoading && !hasCompletedPlanChoice) {
      navigate('/choose-plan', { replace: true });
    }
  }, [user, hasCompletedPlanChoice, isPlanChoiceLoading, navigate]);
}
