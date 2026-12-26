/**
 * @fileoverview Animated modal prompting unauthenticated users to sign in or register.
 */

import { Link } from 'react-router';
import { useBoardStore } from '@/store/boardStore.ts';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { ModalDialog } from '@/components/ModalDialog.tsx';

export function AuthPromptDialog() {
  const authPromptOpen = useBoardStore(s => s.authPromptOpen);
  const closeAuthPrompt = useBoardStore(s => s.closeAuthPrompt);

  return (
    <ModalDialog
      open={authPromptOpen}
      onClose={closeAuthPrompt}
      titleId="auth-prompt-title"
      title="Sign in to continue"
    >
      <p className="text-muted-foreground mb-6 text-sm leading-relaxed">
        Create an account or sign in to open job details, track applications, make notes, upload
        documents, and apply.
      </p>

      <div className="flex flex-col gap-2">
        <Link
          to="/login"
          onClick={closeAuthPrompt}
          className={cn(
            'flex items-center justify-center rounded-full bg-[#18181b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#27272a]',
            FOCUS_RING_CLS,
          )}
        >
          Sign in
        </Link>
        <Link
          to="/register"
          onClick={closeAuthPrompt}
          className={cn(
            'border-border text-foreground hover:bg-muted flex items-center justify-center rounded-full border px-4 py-2.5 text-sm font-medium transition-colors',
            FOCUS_RING_CLS,
          )}
        >
          Create account
        </Link>
      </div>
    </ModalDialog>
  );
}
