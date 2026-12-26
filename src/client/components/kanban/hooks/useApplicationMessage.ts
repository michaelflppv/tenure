/**
 * @fileoverview TanStack Query mutation hook for sending direct platform messages
 * between application parties.
 */

import { useMutation } from '@tanstack/react-query';
import { toast } from 'sonner';
import { sendApplicationMessage, type SendMessagePayload } from '@/api/applicationMessage';

/**
 * TanStack Query mutation hook for sending a direct platform message.
 * Fires a success toast on delivery confirmation and an error toast on failure.
 *
 * @param applicationId - The application ObjectId string.
 */
export function useSendApplicationMessageMutation(applicationId: string) {
  return useMutation({
    mutationFn: (payload: SendMessagePayload) => sendApplicationMessage(applicationId, payload),
    onSuccess: () => {
      toast.success('Message sent', { description: 'Your message has been delivered.' });
    },
    onError: () => {
      toast.error('Failed to send message', { description: 'Please try again.' });
    },
  });
}
