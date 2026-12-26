/**
 * @fileoverview React Email template for the periodic company news digest.
 */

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
import type { DigestInterval } from '../types/enums.js';

/** One news article entry inside a company section. */
interface DigestArticle {
  headline: string;
  sourceName: string;
  externalURL: string;
  description?: string;
  publishedAt: Date;
}

/** One company section containing its selected articles. */
interface DigestCompany {
  companyName: string;
  articles: DigestArticle[];
}

/** Props for the DigestEmail component. */
export interface DigestEmailProps {
  /** Applicant first name used in the greeting. */
  applicantName: string;
  /** Digest frequency label shown in the subject line and header. */
  interval: DigestInterval;
  /** Companies and their pre-selected articles to include in this digest. */
  companies: DigestCompany[];
}

/**
 * Formats a Date into a short human-readable string (e.g. "Jun 12, 2026").
 */
function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * React Email template for the company news digest email.
 */
export function DigestEmail({ applicantName, interval, companies }: DigestEmailProps) {
  const intervalLabel = interval === 'daily' ? 'Daily' : 'Weekly';

  return (
    <Html lang="en">
      <Head />
      <Preview>
        Your {intervalLabel.toLowerCase()} company news digest — {companies.map((c) => c.companyName).join(', ')}
      </Preview>
      <Body style={bodyStyle}>
        <Container style={containerStyle}>
          {/* Header */}
          <Section style={headerStyle}>
            <Heading style={titleStyle}>Your {intervalLabel} News Digest</Heading>
            <Text style={subtitleStyle}>
              Hi {applicantName}, here are the latest updates from companies you are tracking.
            </Text>
          </Section>

          <Hr style={dividerStyle} />

          {/* Company sections */}
          {companies.map((company) => (
            <Section key={company.companyName} style={companySectionStyle}>
              <Heading as="h2" style={companyNameStyle}>
                {company.companyName}
              </Heading>
              {company.articles.map((article) => (
                <Section key={article.externalURL} style={articleStyle}>
                  <Link href={article.externalURL} style={articleLinkStyle}>
                    {article.headline}
                  </Link>
                  <Text style={articleMetaStyle}>
                    {article.sourceName} &middot; {formatDate(article.publishedAt)}
                  </Text>
                  {article.description && (
                    <Text style={articleDescStyle}>
                      {article.description.length > 160
                        ? article.description.slice(0, 157) + '...'
                        : article.description}
                    </Text>
                  )}
                </Section>
              ))}
              <Hr style={dividerStyle} />
            </Section>
          ))}

          {/* Footer */}
          <Section>
            <Text style={footerStyle}>
              You are receiving this because you enabled news digests in your job tracking
              application. Open any company card and toggle &ldquo;Email news digest&rdquo; off to
              stop receiving these emails.
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Inline styles (required for email client compatibility)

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

const headerStyle: React.CSSProperties = {
  marginBottom: '8px',
};

const titleStyle: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: '700',
  color: '#111827',
  margin: '0 0 8px',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '15px',
  color: '#6b7280',
  margin: '0',
};

const dividerStyle: React.CSSProperties = {
  borderColor: '#e5e7eb',
  margin: '24px 0',
};

const companySectionStyle: React.CSSProperties = {
  marginBottom: '8px',
};

const companyNameStyle: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: '600',
  color: '#111827',
  margin: '0 0 16px',
};

const articleStyle: React.CSSProperties = {
  marginBottom: '16px',
};

const articleLinkStyle: React.CSSProperties = {
  fontSize: '15px',
  fontWeight: '500',
  color: '#2563eb',
  textDecoration: 'none',
  display: 'block',
  marginBottom: '4px',
};

const articleMetaStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#9ca3af',
  margin: '0 0 4px',
};

const articleDescStyle: React.CSSProperties = {
  fontSize: '13px',
  color: '#4b5563',
  margin: '0',
  lineHeight: '1.5',
};

const footerStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#9ca3af',
  lineHeight: '1.6',
};
