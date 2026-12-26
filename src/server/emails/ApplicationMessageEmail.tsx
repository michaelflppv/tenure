/**
 * @fileoverview React Email template for direct application messages sent between
 * applicants and companies via the Tenure platform.
 */

import * as React from 'react';
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Preview,
  Section,
  Text,
} from '@react-email/components';

/**
 * Props for the ApplicationMessageEmail template.
 */
export interface ApplicationMessageEmailProps {
  /** Display name of the sender (company name or applicant full name). */
  senderName: string;
  /** Title of the job posting this message relates to. */
  postingTitle: string;
  /** Name of the company involved in the application. */
  companyName: string;
  /** Verbatim message body written by the sender. */
  messageBody: string;
}

/**
 * React Email template for a direct platform message between an applicant and a company.
 * Rendered server-side; not used in the browser.
 */
export function ApplicationMessageEmail({
  senderName,
  postingTitle,
  companyName,
  messageBody,
}: ApplicationMessageEmailProps): React.ReactElement {
  return (
    <Html>
      <Head />
      <Preview>
        Message from {senderName} regarding {postingTitle} at {companyName}
      </Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Heading style={headingStyle}>New Message via Tenure</Heading>
          <Text style={subheadingStyle}>
            {senderName} sent you a message regarding the{' '}
            <strong>{postingTitle}</strong> position at{' '}
            <strong>{companyName}</strong>.
          </Text>
          <Hr style={hrStyle} />
          <Section style={messageContainerStyle}>
            <Text style={messageStyle}>{messageBody}</Text>
          </Section>
          <Hr style={hrStyle} />
          <Text style={footerStyle}>
            You can reply directly to this email — your response will go to{' '}
            {senderName}&apos;s registered email address. This message was sent
            through the Tenure platform.
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle: React.CSSProperties = {
  backgroundColor: '#f4f4f5',
  fontFamily:
    '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif',
  margin: 0,
  padding: '32px 0',
};

const containerStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  borderRadius: '8px',
  maxWidth: '600px',
  margin: '0 auto',
  padding: '40px 48px',
};

const headingStyle: React.CSSProperties = {
  color: '#09090b',
  fontSize: '22px',
  fontWeight: '700',
  lineHeight: '1.3',
  margin: '0 0 12px 0',
};

const subheadingStyle: React.CSSProperties = {
  color: '#52525b',
  fontSize: '15px',
  lineHeight: '1.6',
  margin: '0 0 24px 0',
};

const hrStyle: React.CSSProperties = {
  borderColor: '#e4e4e7',
  borderTopWidth: '1px',
  margin: '24px 0',
};

const messageContainerStyle: React.CSSProperties = {
  backgroundColor: '#fafafa',
  borderLeft: '3px solid #18181b',
  borderRadius: '0 4px 4px 0',
  padding: '16px 20px',
};

const messageStyle: React.CSSProperties = {
  color: '#27272a',
  fontSize: '15px',
  lineHeight: '1.7',
  margin: 0,
  whiteSpace: 'pre-wrap',
};

const footerStyle: React.CSSProperties = {
  color: '#a1a1aa',
  fontSize: '12px',
  lineHeight: '1.5',
  margin: 0,
};
