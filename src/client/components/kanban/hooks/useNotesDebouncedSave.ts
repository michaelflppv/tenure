import { useRef, useState } from 'react';
import { useUpdateNotesMutation } from '@/components/kanban/hooks/useUpdateNotesMutation';

export type NotesSaveStatus = 'idle' | 'saving' | 'saved';

/** Debounces note changes and triggers an autosave mutation after 1 second of inactivity. */
export function useNotesDebouncedSave(applicationId: string, initialNotes: string) {
  const [value, setValue] = useState(initialNotes);
  const [saveStatus, setSaveStatus] = useState<NotesSaveStatus>('idle');
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { mutate: saveNotes, isPending } = useUpdateNotesMutation();

  const displayStatus: NotesSaveStatus = isPending ? 'saving' : saveStatus;

  function handleChange(next: string) {
    setValue(next);
    setSaveStatus('idle');
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      saveNotes(
        { id: applicationId, userNotes: next },
        {
          onSuccess: () => {
            setSaveStatus('saved');
            setTimeout(() => setSaveStatus('idle'), 2000);
          },
        },
      );
    }, 1000);
  }

  return { value, displayStatus, handleChange };
}
