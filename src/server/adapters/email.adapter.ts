/**
 * @fileoverview Adapter for sending transactional emails via the Resend API.
 */

import { Resend } from 'resend';
import { render } from '@react-email/components';
import * as React from 'react';
import { config } from '../config.js';
import { AppError } from '../types/errors.js';

/** Lazily-initialized Resend client singleton. */
let resendClient: Resend | null = null;

/**
 * Returns (or creates) the shared Resend client instance.
 */
function getResendClient(): Resend {
  if (!resendClient) {
    resendClient = new Resend(config.resendApiKey);
  }
  return resendClient;
}

/**
 * Parameters for sending an application message email.
 */
export interface ApplicationMessageEmailOptions {
  /** Address included in Reply-To so the recipient can respond to the sender. */
  replyTo: string;
  /** Recipient email address. */
  to: string;
  /** Email subject line. */
  subject: string;
  /** React element produced by the ApplicationMessageEmail template. */
  component: React.ReactElement;
}

/**
 * Renders an ApplicationMessageEmail component to HTML and sends it via the Resend API.
 * The platform address (DIGEST_FROM_EMAIL) is used as the sender; the Reply-To header
 * is set to the actual sender's registered email so the recipient can reply directly.
 *
 * @param opts - Addressing and content options.
 * @throws {AppError} `EXTERNAL_API_ERROR` (502) when the Resend API call fails.
 */
export async function sendApplicationMessage(opts: ApplicationMessageEmailOptions): Promise<void> {
  const html = await render(opts.component);
  const client = getResendClient();

  const { error } = await client.emails.send({
    from: `Tenure© <${config.digestFromEmail}>`,
    replyTo: opts.replyTo,
    to: opts.to,
    subject: opts.subject,
    html,
  });

  if (error) {
    console.error('[email.adapter] sendApplicationMessage Resend error', error);
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Resend delivery failed: [${error.name}] ${error.message}`,
      502,
    );
  }
}

/**
 * Renders a React Email component to HTML and sends it via the Resend API.
 *
 * @param to        - Recipient email address.
 * @param subject   - Email subject line.
 * @param component - React element produced by a React Email template.
 * @throws {AppError} `EXTERNAL_API_ERROR` (502) when the Resend API call fails.
 */
export async function sendDigestEmail(
  to: string,
  subject: string,
  component: React.ReactElement,
): Promise<void> {
  const html = await render(component);
  const client = getResendClient();

  const { error } = await client.emails.send({
    from: `Tenure© <${config.digestFromEmail}>`,
    to,
    subject,
    html,
    headers: {
      'List-Unsubscribe': `<mailto:${config.digestFromEmail}?subject=Unsubscribe>`,
    },
  });

  if (error) {
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Resend delivery failed: [${error.name}] ${error.message}`,
      502,
    );
  }
}

/**
 * Renders a password-reset React Email component to HTML and sends it via
 * the Resend API. Uses the platform sender address with no extra headers.
 *
 * @param to        - Recipient email address.
 * @param subject   - Email subject line.
 * @param component - React element produced by a React Email template
 *                    (e.g. {@link ResetPasswordEmail}).
 * @throws {AppError} `EXTERNAL_API_ERROR` (502) when the Resend API call fails.
 */
export async function sendPasswordResetEmail(
  to: string,
  subject: string,
  component: React.ReactElement,
): Promise<void> {
  const html = await render(component);
  const client = getResendClient();

  const { error } = await client.emails.send({
    from: `Tenure© <${config.digestFromEmail}>`,
    to,
    subject,
    html,
  });

  if (error) {
    throw new AppError(
      'EXTERNAL_API_ERROR',
      `Resend delivery failed: [${error.name}] ${error.message}`,
      502,
    );
  }
}
