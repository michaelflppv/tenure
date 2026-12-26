/**
 * @fileoverview EmailCommunicationCard component for sending direct platform messages
 * between application parties.
 */

import { useState } from 'react';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { useSendApplicationMessageMutation } from '@/components/kanban/hooks/useApplicationMessage';

interface EmailCommunicationCardProps {
  /** Application ObjectId string; used to address the API endpoint. */
  applicationId: string;
  /** Human-readable name of the recipient: company name or applicant full name. */
  recipientLabel: string;
  /** Title of the job posting for contextual display. */
  postingTitle: string;
}

/**
 * Self-contained form card for sending a direct platform message to the other
 * party in an application. Usable from both the applicant and company detail panels.
 */
export function EmailCommunicationCard({
  applicationId,
  recipientLabel,
  postingTitle,
}: EmailCommunicationCardProps) {
  const [subject, setSubject] = useState('');
  const [messageBody, setMessageBody] = useState('');
  const { mutate, isPending } = useSendApplicationMessageMutation(applicationId);

  const canSend = subject.trim().length > 0 && messageBody.trim().length > 0 && !isPending;

  function handleSend() {
    if (!canSend) return;
    mutate(
      { subject: subject.trim(), messageBody: messageBody.trim() },
      {
        onSuccess: () => {
          setSubject('');
          setMessageBody('');
        },
      },
    );
  }

  return (
    <div className="bg-card border-border flex flex-col rounded-lg border">
      <div className="px-5 pt-4 pb-5">
        <span className="font-display text-sm font-semibold text-[#121212]">
          Send a Message to {recipientLabel}
        </span>
        <p className="mt-1 mb-4 text-xs leading-relaxed text-[#616161]">
          Regarding <span className="font-medium text-[#121212]">{postingTitle}</span>. Your message
          will be delivered to {recipientLabel}&apos;s email. They can reply directly to you.
        </p>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`msg-subject-${applicationId}`}
              className="font-display text-xs font-semibold tracking-widest text-[#616161] uppercase"
            >
              Subject
            </label>
            <input
              id={`msg-subject-${applicationId}`}
              type="text"
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="Subject…"
              maxLength={200}
              disabled={isPending}
              className={cn(
                'border-border bg-sand w-full rounded-lg border px-3 py-2.5 text-sm text-[#121212] placeholder:text-[#616161] disabled:opacity-50',
                FOCUS_RING_CLS,
              )}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor={`msg-body-${applicationId}`}
              className="font-display text-xs font-semibold tracking-widest text-[#616161] uppercase"
            >
              Message
            </label>
            <textarea
              id={`msg-body-${applicationId}`}
              value={messageBody}
              onChange={e => setMessageBody(e.target.value)}
              placeholder="Write your message…"
              rows={4}
              maxLength={8000}
              disabled={isPending}
              className={cn(
                'border-border bg-sand w-full resize-none rounded-lg border px-3 py-2.5 text-sm text-[#121212] placeholder:text-[#616161] disabled:opacity-50',
                FOCUS_RING_CLS,
              )}
            />
            <p className="text-right text-xs text-[#616161] tabular-nums">
              {messageBody.length}/8000
            </p>
          </div>

          <button
            onClick={handleSend}
            disabled={!canSend}
            className={cn(
              'font-display flex items-center justify-center gap-2 self-end rounded-full bg-[#18181b] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#27272a] disabled:cursor-not-allowed disabled:opacity-50',
              FOCUS_RING_CLS,
            )}
          >
            {isPending ? 'Sending…' : 'Send Message'}
          </button>
        </div>
      </div>
    </div>
  );
}
