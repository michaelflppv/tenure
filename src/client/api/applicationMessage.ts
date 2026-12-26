/**
 * @fileoverview API client functions for the email messaging feature.
 */

import { api } from '@/lib/apiClient';

/** Payload for sending a direct platform message. */
export interface SendMessagePayload {
  subject: string;
  messageBody: string;
}

/**
 * Sends a direct platform message from the authenticated user to the other party
 * in the application.
 *
 * @param applicationId - The application ObjectId string.
 * @param payload       - Validated subject and message body.
 */
export async function sendApplicationMessage(
  applicationId: string,
  payload: SendMessagePayload,
): Promise<void> {
  await api.post(`/applications/${applicationId}/message/send`, payload);
}
