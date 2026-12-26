import * as React from 'react';
import {
  Body,
  Container,
  Head,
  Heading,
  Hr,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from '@react-email/components';

export interface ResetPasswordEmailProps {
  resetLink: string;
}

export function ResetPasswordEmail({ resetLink }: ResetPasswordEmailProps) {
  return (
    <Html lang="en">
      <Head />
      <Preview>Reset your Tenure password</Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          <Heading style={titleStyle}>Reset your password</Heading>
          <Text style={paragraphStyle}>
            We received a request to reset the password for your Tenure account.
            Click the button below to set a new password.
          </Text>
          <Section style={buttonSectionStyle}>
            <Link href={resetLink} style={buttonStyle}>
              Reset Password
            </Link>
          </Section>
          <Text style={paragraphStyle}>
            This link will expire in 1 hour. If you did not request a password
            reset, you can safely ignore this email.
          </Text>
          <Text style={paragraphStyle}>
            If the button does not work, copy and paste this URL into your browser:
          </Text>
          <Text style={linkTextStyle}>{resetLink}</Text>
          <Hr style={dividerStyle} />
          <Text style={footerStyle}>
            Tenure — Smart job application tracking
          </Text>
        </Container>
      </Body>
    </Html>
  );
}

const bodyStyle: React.CSSProperties = {
  backgroundColor: '#f6f9fc',
  fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
};

const containerStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  margin: '0 auto',
  padding: '40px 32px',
  maxWidth: '600px',
  borderRadius: '8px',
};

const titleStyle: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#111827',
  margin: '0 0 16px',
};

const paragraphStyle: React.CSSProperties = {
  fontSize: '15px',
  color: '#4b5563',
  lineHeight: '1.6',
  margin: '0 0 16px',
};

const buttonSectionStyle: React.CSSProperties = {
  textAlign: 'center',
  margin: '24px 0',
};

const buttonStyle: React.CSSProperties = {
  backgroundColor: '#111827',
  color: '#ffffff',
  padding: '12px 32px',
  borderRadius: '8px',
  textDecoration: 'none',
  fontSize: '15px',
  fontWeight: '600',
  display: 'inline-block',
};

const linkTextStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#2563eb',
  wordBreak: 'break-all',
  margin: '0 0 16px',
};

const dividerStyle: React.CSSProperties = {
  borderColor: '#e5e7eb',
  margin: '24px 0',
};

const footerStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#9ca3af',
  textAlign: 'center',
};
