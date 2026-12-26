/** @fileoverview State and save logic for inline editing of the applicant profile slogan. */

import { useEffect, useRef, useState } from 'react';
import type { ApplicantProfile } from '@/models/applicantProfile';
import { useUpdateApplicantProfile } from '@/hooks/useApplicantProfile';

interface UseProfileSloganEditorOptions {
  profile?: ApplicantProfile | null;
  /** Text shown and restored when the user clears the slogan input. */
  fallbackSlogan: string;
}

/** Coordinates slogan draft state, keyboard behavior, and profile persistence. */
export function useProfileSloganEditor({ profile, fallbackSlogan }: UseProfileSloganEditorOptions) {
  const savedSlogan = profile?.slogan || fallbackSlogan;
  const [sloganDraft, setSloganDraft] = useState<string | null>(null);
  const [saveError, setSaveError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  // Prevents the blur event after Escape/Enter from triggering a second save.
  const shouldSaveOnBlurRef = useRef(true);
  const { mutate: updateProfile, isPending } = useUpdateApplicantProfile();

  const isEditingSlogan = sloganDraft !== null;

  useEffect(() => {
    if (isEditingSlogan) inputRef.current?.focus();
  }, [isEditingSlogan]);

  const startEditingSlogan = () => {
    setSloganDraft(savedSlogan);
    setSaveError(false);
    shouldSaveOnBlurRef.current = true;
  };

  /** Persists the current draft, falling back to the default slogan when empty. */
  const saveSlogan = (ignoreBlurGuard = false) => {
    if (isPending) return;

    if (!ignoreBlurGuard && !shouldSaveOnBlurRef.current) {
      shouldSaveOnBlurRef.current = true;
      return;
    }

    // Empty input falls back to the default visible slogan instead of saving blank text.
    const nextSlogan = (sloganDraft ?? savedSlogan).trim() || fallbackSlogan;
    setSaveError(false);
    updateProfile(
      { slogan: nextSlogan },
      {
        onSuccess: () => {
          setSloganDraft(null);
        },
        onError: () => setSaveError(true),
      },
    );
  };

  const saveSloganFromKeyboard = () => {
    shouldSaveOnBlurRef.current = false;
    saveSlogan(true);
  };

  const cancelEditingSlogan = () => {
    shouldSaveOnBlurRef.current = false;
    setSloganDraft(null);
  };

  return {
    displaySlogan: savedSlogan,
    sloganDraft: sloganDraft ?? savedSlogan,
    setSloganDraft,
    isEditingSlogan,
    isPending,
    saveError,
    inputRef,
    startEditingSlogan,
    saveSlogan,
    saveSloganFromKeyboard,
    cancelEditingSlogan,
  };
}
