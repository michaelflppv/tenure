/**
 * @fileoverview Zustand store owning the global "which upgrade dialog is
 * open" UI state, plus which upgrade prompts the current account has
 * permanently dismissed.
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UpgradeFeatureKey = 'aiSummary' | 'newsLimit' | 'comparisonLimit' | 'analytics';

interface UpgradePromptState {
  /** Whether the shared upgrade dialog is currently visible. */
  isOpen: boolean;
  /** Which Free-tier limit triggered the dialog; drives its copy and actions. */
  featureKey: UpgradeFeatureKey | null;
  /** Dismissed feature keys per userId, persisted to localStorage. */
  dismissedByUser: Record<string, UpgradeFeatureKey[]>;
  /** Opens the dialog for the given feature. */
  openUpgradePrompt: (featureKey: UpgradeFeatureKey) => void;
  /** Hides the dialog. */
  closeUpgradePrompt: () => void;
  /** Permanently dismisses a feature's upgrade prompt for the given user. */
  dismissFeature: (userId: string, featureKey: UpgradeFeatureKey) => void;
  /** Whether the given user has already dismissed this feature's upgrade prompt. */
  isFeatureDismissed: (userId: string | undefined, featureKey: UpgradeFeatureKey) => boolean;
}

export const useUpgradePromptStore = create<UpgradePromptState>()(
  persist(
    (set, get) => ({
      isOpen: false,
      featureKey: null,
      dismissedByUser: {},

      openUpgradePrompt: featureKey => set({ isOpen: true, featureKey }),
      closeUpgradePrompt: () => set({ isOpen: false }),

      dismissFeature: (userId, featureKey) =>
        set(state => {
          const existing = state.dismissedByUser[userId] ?? [];
          if (existing.includes(featureKey)) return state;
          return {
            dismissedByUser: { ...state.dismissedByUser, [userId]: [...existing, featureKey] },
          };
        }),

      isFeatureDismissed: (userId, featureKey) =>
        !!userId && (get().dismissedByUser[userId]?.includes(featureKey) ?? false),
    }),
    {
      name: 'tenure-upgrade-dismissals',
      partialize: state => ({ dismissedByUser: state.dismissedByUser }),
    },
  ),
);
