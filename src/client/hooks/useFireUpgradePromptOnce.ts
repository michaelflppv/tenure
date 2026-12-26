/**
 * @fileoverview Fires the shared upgrade-prompt dialog once per mount for a
 * given feature, unless the current user has already dismissed it.
 */

import { useEffect, useRef } from 'react';
import { useAuth } from './useAuth';
import { useUpgradePromptStore, type UpgradeFeatureKey } from '@/store/upgradePromptStore';

/**
 * @param shouldFire - Whether this feature is currently in its locked state (e.g. `isLocked`).
 * @param featureKey - Which upgrade-prompt feature to open if not already dismissed.
 */
export function useFireUpgradePromptOnce(shouldFire: boolean, featureKey: UpgradeFeatureKey) {
  const { user } = useAuth();
  const openUpgradePrompt = useUpgradePromptStore(s => s.openUpgradePrompt);
  const isFeatureDismissed = useUpgradePromptStore(s => s.isFeatureDismissed);
  const hasFiredRef = useRef(false);

  useEffect(() => {
    if (!shouldFire || hasFiredRef.current) return;
    if (user && !isFeatureDismissed(user.userId, featureKey)) {
      hasFiredRef.current = true;
      openUpgradePrompt(featureKey);
    }
  }, [shouldFire, user, openUpgradePrompt, isFeatureDismissed, featureKey]);
}
