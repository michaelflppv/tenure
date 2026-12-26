import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { useAuth } from '../hooks/useAuth';
import {
  useCompanyNews,
  useCompanyNewsSummary,
} from '@/components/kanban/hooks/useCompanyIntelligence';
import { SectionLabel, CompanySummaryCard, CompanyNewsGrid } from '@/components/kanban/detail';
import { isCompanyProfile } from '../models/auth';
import { CONTENT_CARD_CLS, CARD_HEADING_CLS } from '../components/company/types';

export default function CompanyOverviewPage() {
  const { user } = useAuth();
  const reduceMotion = useReducedMotion();
  const profile = user && isCompanyProfile(user.profile) ? user.profile : undefined;

  // This page is Company-only (route guarded), so the viewer is always the
  // company that owns companyId; both intelligence queries are enabled.
  const companyId = user?.userId ?? null;
  const summary = useCompanyNewsSummary(companyId);
  const news = useCompanyNews(companyId);

  if (!user || !profile) {
    return <p className="text-smoke text-sm">Loading profile…</p>;
  }

  const container: Variants = {
    hidden: {},
    visible: { transition: { staggerChildren: reduceMotion ? 0 : 0.08 } },
  };
  const item: Variants = {
    hidden: { opacity: 0, y: reduceMotion ? 0 : 14 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: [0.22, 1, 0.36, 1] } },
  };

  return (
    <motion.div
      variants={container}
      initial="hidden"
      animate="visible"
      className="flex flex-col gap-6"
    >
      <motion.section variants={item} className={CONTENT_CARD_CLS}>
        <h2 className={CARD_HEADING_CLS}>About</h2>
        {profile.description ? (
          <p className="text-ink mt-3 text-sm leading-relaxed">{profile.description}</p>
        ) : (
          <p className="text-smoke mt-3 text-xs">
            No company description yet. Use “Edit profile” to introduce your company.
          </p>
        )}
        {profile.websiteURL && (
          <a
            href={profile.websiteURL}
            target="_blank"
            rel="noreferrer"
            className="text-charcoal mt-4 inline-block text-sm font-medium hover:underline focus:outline-none focus-visible:underline"
          >
            {profile.websiteURL.replace(/^https?:\/\//, '')}
          </a>
        )}
      </motion.section>

      <motion.section variants={item}>
        <CompanySummaryCard data={summary.data} isLoading={summary.isLoading} showFooter />
      </motion.section>

      {(profile.industry || profile.employeeRange || profile.websiteURL) && (
        <motion.section variants={item} className={CONTENT_CARD_CLS}>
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
                    rel="noreferrer"
                    className="font-medium text-[#3B71CA] hover:underline"
                  >
                    {profile.websiteURL.replace(/^https?:\/\//, '')}
                  </a>
                </dd>
              </div>
            )}
          </dl>
        </motion.section>
      )}

      {profile.headquarterLocation && (
        <motion.section variants={item} className={CONTENT_CARD_CLS}>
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
        </motion.section>
      )}

      <motion.section variants={item} className="flex flex-col gap-3">
        <SectionLabel>Company news</SectionLabel>
        <CompanyNewsGrid
          news={news.data?.articles}
          isLoading={news.isLoading}
          isError={news.isError}
        />
      </motion.section>
    </motion.div>
  );
}
