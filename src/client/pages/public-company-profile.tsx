import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router';
import { useQuery } from '@tanstack/react-query';
import { ArrowLeft } from 'lucide-react';
import { fetchCompanyProfile } from '../api/company';
import { getCompanyJobPostings } from '../api/jobPosting';
import { useCompanyNews } from '../components/kanban/hooks/useCompanyIntelligence';
import { CompanyAvatar, CompanyNewsGrid } from '../components/kanban/detail';
import { CONTRACT_TYPE_LABELS, WORK_ARRANGEMENT_LABELS } from '../models/jobPosting';
import type { ContractType, WorkArrangement, PublicJobPosting } from '../models/jobPosting';
import { CONTENT_CARD_CLS, CARD_HEADING_CLS } from '../components/company/types';
import { cn } from '../lib/utils';
import { formatCompanySubtitle } from '../components/kanban/utils';
import { formatLocation } from '../utils/formatLocation';

const TABS = ['About', 'Open Positions', 'News'] as const;
type Tab = (typeof TABS)[number];

export default function PublicCompanyProfilePage() {
  const { companyId } = useParams<{ companyId: string }>();
  const navigate = useNavigate();
  const [tab, setTab] = useState<Tab>('About');

  const { data: profile, isLoading: profileLoading, isError: profileError } = useQuery({
    queryKey: ['public-company-profile', companyId],
    queryFn: () => fetchCompanyProfile(companyId!),
    enabled: !!companyId,
  });

  const { data: postings = [], isLoading: postingsLoading } = useQuery({
    queryKey: ['public-postings', companyId],
    queryFn: () => getCompanyJobPostings(companyId!),
    enabled: !!companyId,
  });

  const { data: news, isLoading: newsLoading, isError: newsError } = useCompanyNews(companyId ?? null);

  const activePostings = (postings as PublicJobPosting[]).filter(p => p.status === 'Active');

  const subtitle = profile ? formatCompanySubtitle(profile) : undefined;

  if (profileLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-[rgba(17,17,17,0.5)]">Loading…</p>
      </div>
    );
  }

  if (profileError || !profile) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <p className="text-sm text-red-400">Company not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F7F9]">
      {/* Banner */}
      <div className="banner-placeholder h-40 w-full overflow-hidden sm:h-52">
        {profile.bannerImageURL && (
          <img
            src={profile.bannerImageURL}
            alt=""
            className="h-full w-full object-cover"
            onError={e => { e.currentTarget.style.display = 'none'; }}
          />
        )}
      </div>

      <div className="mx-auto max-w-4xl px-6 py-6">
        {/* Back */}
        <button
          onClick={() => navigate(-1)}
          className="mb-6 flex items-center gap-1.5 text-sm text-[rgba(17,17,17,0.5)] hover:text-[#111111] transition-colors"
        >
          <ArrowLeft className="size-4" />
          Back
        </button>

        {/* Header */}
        <div className="mb-6 flex items-center gap-4">
          <CompanyAvatar name={profile.companyName} logoUrl={profile.logoURL} size="lg" />
          <div className="min-w-0">
            <h1 className="font-display text-2xl font-bold text-[#111111]">{profile.companyName}</h1>
            {subtitle && <p className="mt-0.5 text-sm text-[rgba(17,17,17,0.55)]">{subtitle}</p>}
          </div>
        </div>

        {/* Tab bar */}
        <div className="mb-6 flex gap-1 border-b border-[rgba(17,17,17,0.08)]">
          {TABS.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={cn(
                'relative flex items-center gap-1.5 px-3 py-2.5 text-xs font-medium uppercase tracking-wide transition-colors',
                tab === t
                  ? 'text-[#3B71CA]'
                  : 'text-[rgba(17,17,17,0.55)] hover:text-[#111111]',
              )}
            >
              {t}
              {t === 'Open Positions' && !postingsLoading && activePostings.length > 0 && (
                <span className={cn(
                  'rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none',
                  tab === t ? 'bg-[#3B71CA] text-white' : 'bg-[rgba(17,17,17,0.1)] text-[rgba(17,17,17,0.6)]',
                )}>
                  {activePostings.length}
                </span>
              )}
              {tab === t && (
                <span className="absolute inset-x-0 -bottom-px h-0.5 bg-[#3B71CA]" />
              )}
            </button>
          ))}
        </div>

        {/* About */}
        {tab === 'About' && (
          <div className="flex flex-col gap-4">
            {profile.description && (
              <div className={CONTENT_CARD_CLS}>
                <h2 className={CARD_HEADING_CLS}>Overview</h2>
                <p className="mt-3 text-sm leading-relaxed text-[rgba(17,17,17,0.75)]">
                  {profile.description}
                </p>
              </div>
            )}

            {(profile.industry || profile.employeeRange || profile.websiteURL || profile.headquarterLocation) && (
              <div className={CONTENT_CARD_CLS}>
                <h2 className={CARD_HEADING_CLS}>Details</h2>
                <dl className="mt-3 flex flex-col gap-2.5">
                  {profile.industry && (
                    <div className="flex gap-3 text-sm">
                      <dt className="w-32 shrink-0 text-[rgba(17,17,17,0.5)]">Industry</dt>
                      <dd className="font-medium text-[#111111]">{profile.industry}</dd>
                    </div>
                  )}
                  {profile.employeeRange && (
                    <div className="flex gap-3 text-sm">
                      <dt className="w-32 shrink-0 text-[rgba(17,17,17,0.5)]">Company size</dt>
                      <dd className="font-medium text-[#111111]">{profile.employeeRange}</dd>
                    </div>
                  )}
                  {profile.websiteURL && (
                    <div className="flex gap-3 text-sm">
                      <dt className="w-32 shrink-0 text-[rgba(17,17,17,0.5)]">Website</dt>
                      <dd>
                        <a
                          href={profile.websiteURL}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-medium text-[#3B71CA] hover:underline"
                        >
                          {profile.websiteURL.replace(/^https?:\/\//, '')}
                        </a>
                      </dd>
                    </div>
                  )}
                </dl>
              </div>
            )}

            {profile.headquarterLocation && (
              <div className={CONTENT_CARD_CLS}>
                <h2 className={CARD_HEADING_CLS}>Location</h2>
                <p className="mt-1 mb-3 text-sm text-[rgba(17,17,17,0.6)]">{profile.headquarterLocation}</p>
                <div className="overflow-hidden rounded-sm">
                  <iframe
                    title="Company location"
                    width="100%"
                    height="280"
                    src={`https://maps.google.com/maps?q=${encodeURIComponent(profile.headquarterLocation)}&output=embed`}
                    loading="lazy"
                    className="block"
                  />
                </div>
              </div>
            )}

            {!profile.description && !profile.industry && !profile.employeeRange && !profile.websiteURL && !profile.headquarterLocation && (
              <p className="text-sm text-[rgba(17,17,17,0.4)]">No company information available.</p>
            )}
          </div>
        )}

        {/* Open Positions */}
        {tab === 'Open Positions' && (
          <div className="flex flex-col gap-3">
            {postingsLoading && <p className="text-sm text-[rgba(17,17,17,0.4)]">Loading…</p>}
            {!postingsLoading && activePostings.length === 0 && (
              <p className="text-sm text-[rgba(17,17,17,0.4)]">No open positions right now.</p>
            )}
            {activePostings.map(posting => {
              const chips = [
                formatLocation(posting.location),
                posting.contractType ? CONTRACT_TYPE_LABELS[posting.contractType as ContractType] : null,
                posting.workArrangement ? WORK_ARRANGEMENT_LABELS[posting.workArrangement as WorkArrangement] : null,
              ].filter(Boolean) as string[];

              return (
                <Link
                  key={posting.id}
                  to={`/jobs/${posting.id}`}
                  className={cn(CONTENT_CARD_CLS, 'block hover:border-[rgba(17,17,17,0.2)] transition-colors')}
                >
                  <p className="font-display font-semibold text-[#111111]">{posting.title}</p>
                  {chips.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {chips.map(chip => (
                        <span key={chip} className="rounded-sm border border-[rgba(17,17,17,0.1)] px-2 py-0.5 text-xs text-[rgba(17,17,17,0.6)]">
                          {chip}
                        </span>
                      ))}
                    </div>
                  )}
                  {posting.description && (
                    <p className="mt-2 line-clamp-2 text-sm text-[rgba(17,17,17,0.55)]">{posting.description}</p>
                  )}
                </Link>
              );
            })}
          </div>
        )}

        {/* News */}
        {tab === 'News' && (
          <CompanyNewsGrid news={news?.articles} isLoading={newsLoading} isError={newsError} />
        )}
      </div>
    </div>
  );
}
