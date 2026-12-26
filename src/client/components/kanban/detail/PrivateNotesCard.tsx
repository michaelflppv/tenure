/** @fileoverview Applicant-only private notes card with debounced autosave. */

import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { useNotesDebouncedSave } from '@/components/kanban/hooks/useNotesDebouncedSave';
import { CardHeading } from './primitives';

export function PrivateNotesCard({
  applicationId,
  initialNotes,
}: {
  applicationId: string;
  initialNotes: string;
}) {
  const { value, displayStatus, handleChange } = useNotesDebouncedSave(applicationId, initialNotes);
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="bg-card border-border flex h-full flex-col rounded-lg border p-5">
      <div className="mb-4 flex items-center justify-between">
        <CardHeading>Private Notes</CardHeading>
        <div className="flex items-center gap-2">
          {displayStatus === 'saving' && <span className="text-xs text-[#616161]">Saving…</span>}
          {displayStatus === 'saved' && <span className="text-xs text-green-700">Saved</span>}
          <button
            onClick={() => setIsEditing(e => !e)}
            className={cn(
              'border-border hover:bg-sand rounded-full border px-3 py-1 text-xs font-medium text-[#616161] transition-colors hover:text-[#121212]',
              FOCUS_RING_CLS,
            )}
          >
            {isEditing ? 'Done' : 'Edit'}
          </button>
        </div>
      </div>

      {isEditing ? (
        <textarea
          value={value}
          onChange={e => handleChange(e.target.value)}
          placeholder="Add private notes about this application…"
          rows={6}
          className={cn(
            'border-border bg-sand w-full flex-1 resize-none rounded-lg border px-3 py-2 text-sm text-[#121212] placeholder:text-[#616161]',
            FOCUS_RING_CLS,
          )}
          aria-label="Private notes"
          autoFocus
        />
      ) : (
        <div className="flex-1">
          {value ? (
            <p className="text-sm leading-relaxed text-[#616161]">{value}</p>
          ) : (
            <p className="text-sm text-[#616161] italic">No notes yet.</p>
          )}
        </div>
      )}

      <p className="mt-4 text-xs text-[#616161]">
        Visible only to you. Never shared with the company.
      </p>
    </div>
  );
}
