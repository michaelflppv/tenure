/** @fileoverview Inline editable slogan used in the applicant profile header. */

import type { ApplicantProfile } from '../../models/applicantProfile';
import { useProfileSloganEditor } from './hooks/useProfileSloganEditor';

interface EditableSloganProps {
  profile?: ApplicantProfile | null;
  /** Text shown when the profile does not have a saved slogan yet. */
  fallbackSlogan: string;
}

/** Renders the applicant slogan as read-only text or an inline edit input. */
export function EditableSlogan({ profile, fallbackSlogan }: EditableSloganProps) {
  const {
    displaySlogan,
    sloganDraft,
    setSloganDraft,
    isEditingSlogan,
    isPending,
    saveError,
    inputRef,
    startEditingSlogan,
    saveSlogan,
    saveSloganFromKeyboard,
    cancelEditingSlogan,
  } = useProfileSloganEditor({ profile, fallbackSlogan });

  return (
    <div className="mt-2">
      {isEditingSlogan ? (
        <input
          ref={inputRef}
          aria-label="Profile slogan"
          value={sloganDraft}
          disabled={isPending}
          maxLength={120}
          onChange={event => setSloganDraft(event.target.value)}
          onBlur={() => saveSlogan()}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault();
              saveSloganFromKeyboard();
            }
            if (event.key === 'Escape') {
              event.preventDefault();
              cancelEditingSlogan();
            }
          }}
          className="border-border w-full rounded-lg border bg-white px-3 py-1.5 text-sm text-[#121212] placeholder:text-[#616161] transition-colors focus:border-[#18181b] focus:outline-none disabled:opacity-60"
        />
      ) : (
        <button
          type="button"
          onClick={startEditingSlogan}
          className="group flex max-w-full items-center gap-1.5 text-left"
        >
          <span className="truncate text-sm text-[#616161] transition-colors group-hover:text-[#121212]">
            {displaySlogan}
          </span>
          <span className="font-display text-[10px] tracking-widest text-[#3B71CA] uppercase opacity-0 transition-opacity group-hover:opacity-100">
            Edit
          </span>
        </button>
      )}
      {saveError && <p className="mt-1 text-xs text-red-600">Could not save slogan.</p>}
    </div>
  );
}
