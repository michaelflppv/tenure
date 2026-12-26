/**
 * @fileoverview Full-screen animated detail panel for a job posting selected from
 * the Job Search column.
 */

import { useMemo, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { Skeleton } from '@/components/ui/skeleton';
import { useBoardStore } from '@/store/boardStore.ts';
import { usePostingDetail } from '@/components/kanban/hooks/usePostingDetail';
import { useCompanyProfile } from '@/components/kanban/hooks/useCompanyProfile';
import {
  useCompanyNews,
  useCompanyNewsSummary,
} from '@/components/kanban/hooks/useCompanyIntelligence';
import {
  useApplicationNews,
  useApplicationNewsSummary,
} from '@/components/kanban/hooks/useApplicationNews';
import { useApplicationDetail } from '@/components/kanban/hooks/useApplicationDetail';
import { useDocuments } from '@/components/kanban/hooks/useDocuments';
import { useSubscriptionStatus } from '@/hooks/useCheckout';
import { useAuth } from '@/hooks/useAuth';
import { UserRole } from '@/models/auth';
import { isPremiumActive } from '@/models/subscription';
import { postingKeys } from '@/lib/queryKeys';
import {
  SectionLabel,
  CompanyIdentity,
  DetailPanelShell,
  PositionDescriptionCard,
  JobMetaCard,
  CompanySummaryCard,
  CompanyNewsGrid,
  DetailTabBar,
  PrivateNotesCard,
  ApplyButton,
  type DetailTab,
} from '@/components/kanban/detail';
import { ApplicationStage } from '@/models/application';
import type { PublicJobPosting as JobPosting } from '@/models/jobPosting';
import { ConfirmDeleteDialog } from '@/components/kanban/ConfirmDeleteDialog';
import { useCreateApplicationMutation } from '@/components/kanban/hooks/useCreateApplicationMutation';
import { useDeleteApplicationMutation } from '@/components/kanban/hooks/useDeleteApplicationMutation';
import { ApplicationDocumentsCard } from '@/components/kanban/ApplicationDocumentsCard';
import ApplicationStageTracker from '@/components/ApplicationStageTracker';
import { PROGRESS_STAGES, DETAIL_SECTION_VARIANTS } from '@/components/kanban/types';
import { formatCompanySubtitle } from '@/components/kanban/utils';

function PostingCompanyCard({
  companyId,
  companyName,
  companySubtitle,
  companyLogoUrl,
}: {
  companyId?: string | null;
  companyName: string;
  companySubtitle?: string;
  companyLogoUrl?: string;
}) {
  return (
    <div className="bg-card border-border rounded-lg border px-6 py-5">
      <CompanyIdentity
        name={companyName}
        subtitle={companySubtitle}
        logoUrl={companyLogoUrl}
        companyId={companyId}
      />
    </div>
  );
}

function PostingCompanySummaryCard({
  companyId,
  applicationId,
  isLocked,
}: {
  companyId: string;
  applicationId?: string;
  isLocked: boolean;
}) {
  const appSummary = useApplicationNewsSummary(applicationId ?? null, !isLocked);
  const coSummary = useCompanyNewsSummary(applicationId ? null : companyId, !isLocked);
  const { data, isLoading } = applicationId ? appSummary : coSummary;
  return <CompanySummaryCard data={data} isLoading={isLoading} isLocked={isLocked} />;
}

function PostingCompanyNewsSection({
  companyId,
  applicationId,
}: {
  companyId: string;
  applicationId?: string;
}) {
  const { user } = useAuth();
  const isApplicant = user?.userRole === UserRole.Applicant;
  const appNews = useApplicationNews(applicationId ?? null);
  const coNews = useCompanyNews(applicationId ? null : companyId, isApplicant);
  const { data: newsResult, isLoading, isError } = applicationId ? appNews : coNews;
  return (
    <CompanyNewsGrid
      news={newsResult?.articles}
      isLoading={isLoading}
      isError={isError}
      isLimited={newsResult?.isLimited}
      totalCount={newsResult?.totalCount}
    />
  );
}

/** Full-screen detail panel for the selected job posting. */
export function PostingDetailPanel() {
  const selectedPostingId = useBoardStore(s => s.selectedPostingId);
  const selectPosting = useBoardStore(s => s.selectPosting);
  const cards = useBoardStore(s => s.cards);
  const queryClient = useQueryClient();

  const { data: detail, isLoading, isError } = usePostingDetail(selectedPostingId);
  const cachedPosting = useMemo(() => {
    if (!selectedPostingId) return undefined;
    const cachedLists = queryClient.getQueriesData<JobPosting[]>({ queryKey: postingKeys.all });
    return cachedLists
      .flatMap(([, postings]) => postings ?? [])
      .find(posting => posting.id === selectedPostingId);
  }, [queryClient, selectedPostingId]);

  const existingApplication = selectedPostingId
    ? Object.values(cards)
        .flat()
        .find(app => app.jobPostingId === selectedPostingId)
    : undefined;
  const isSaved = Boolean(existingApplication);

  const resolvedTitle = detail?.title ?? cachedPosting?.title ?? existingApplication?.jobTitle;
  const resolvedCompanyId =
    detail?.companyId ?? cachedPosting?.companyId ?? existingApplication?.companyId ?? null;
  const resolvedCompanyName =
    detail?.companyName ?? cachedPosting?.companyName ?? existingApplication?.companyName;
  const resolvedDescription = detail?.description ?? cachedPosting?.description;
  const resolvedBenefits = detail?.benefits ?? cachedPosting?.benefits;
  const resolvedLocation =
    detail?.location ?? cachedPosting?.location ?? existingApplication?.location;
  const resolvedContractType =
    detail?.contractType ?? cachedPosting?.contractType ?? existingApplication?.contractType;
  const resolvedWorkArrangement =
    detail?.workArrangement ??
    cachedPosting?.workArrangement ??
    existingApplication?.workArrangement;
  const resolvedSalaryMin =
    detail?.salaryMin ?? cachedPosting?.salaryMin ?? existingApplication?.salaryMin;
  const resolvedSalaryMax =
    detail?.salaryMax ?? cachedPosting?.salaryMax ?? existingApplication?.salaryMax;
  const resolvedCurrency =
    detail?.currency ?? cachedPosting?.currency ?? existingApplication?.currency;
  const resolvedStartDate = detail?.startDate ?? cachedPosting?.startDate;
  const persistedApplicationId =
    existingApplication && !existingApplication.id.startsWith('optimistic-')
      ? existingApplication.id
      : undefined;
  const { data: applicationDetail } = useApplicationDetail(persistedApplicationId ?? null);
  const createPostingPayload = detail ?? cachedPosting;

  const { data: companyProfile } = useCompanyProfile(resolvedCompanyId);
  const { data: subscription, isLoading: isSubLoading } = useSubscriptionStatus();
  // Default to unlocked while the subscription status is still loading, so a
  // Premium user never sees the locked placeholder (and its upgrade dialog)
  // flash on a cold navigation before their plan is known.
  const isLocked = !isSubLoading && !isPremiumActive(subscription);

  const docs = useDocuments(persistedApplicationId ?? null);

  const companySubtitle = formatCompanySubtitle(companyProfile);

  const createMutation = useCreateApplicationMutation();
  const deleteMutation = useDeleteApplicationMutation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const reduceMotion = useReducedMotion();

  // Reset to the first tab whenever a different posting is opened.
  const [lastPostingId, setLastPostingId] = useState(selectedPostingId);
  if (selectedPostingId !== lastPostingId) {
    setLastPostingId(selectedPostingId);
    setActiveTab('overview');
  }

  const tabs: DetailTab[] = [
    { id: 'overview', label: 'Overview' },
    ...(resolvedCompanyId ? [{ id: 'intelligence', label: 'Company Intelligence' }] : []),
    ...(persistedApplicationId ? [{ id: 'content', label: 'Your Content' }] : []),
  ];
  // Guard against a stale tab id (e.g. 'content' after the posting is no longer saved).
  const safeTab = tabs.some(t => t.id === activeTab) ? activeTab : 'overview';

  function handleStarClick() {
    if (!selectedPostingId || !createPostingPayload) return;
    if (!isSaved) {
      createMutation.mutate({
        postingId: selectedPostingId,
        applicantStage: ApplicationStage.Saved,
        posting: createPostingPayload,
      });
    } else if (localStorage.getItem('tenure:confirm-delete-star') === 'true') {
      if (existingApplication) deleteMutation.mutate(existingApplication.id);
    } else {
      setDeleteDialogOpen(true);
    }
  }

  return (
    <>
      <DetailPanelShell
        isOpen={Boolean(selectedPostingId)}
        ariaLabel="Job posting detail"
        onBack={() => selectPosting(null)}
      >
        <div className="mx-auto w-full max-w-6xl shrink-0 px-6 pt-6 pb-4">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              {isLoading && !resolvedTitle ? (
                <Skeleton className="h-9 w-72 rounded-lg" />
              ) : (
                <h1 className="font-serif text-3xl leading-tight tracking-[-0.02em] text-[#121212] sm:text-4xl">
                  {resolvedTitle ?? '—'}
                </h1>
              )}
            </div>
            {!(isLoading && !resolvedTitle) && (
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={handleStarClick}
                  disabled={
                    createMutation.isPending ||
                    deleteMutation.isPending ||
                    (!isSaved && !createPostingPayload)
                  }
                  className={cn(
                    'shrink-0 rounded-full px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-40',
                    FOCUS_RING_CLS,
                    isSaved || createMutation.isPending
                      ? 'bg-[#18181b] text-white hover:bg-[#27272a]'
                      : 'border border-[#18181b] text-[#18181b] hover:bg-[#18181b]/5',
                  )}
                  aria-label={isSaved ? 'Remove from board' : 'Save to board'}
                >
                  {isSaved || createMutation.isPending ? 'Saved' : 'Save'}
                </button>
                {persistedApplicationId &&
                  existingApplication?.applicantStage === ApplicationStage.Saved && (
                    <ApplyButton
                      applicationId={persistedApplicationId}
                      submittedAt={existingApplication?.submittedAt}
                    />
                  )}
              </div>
            )}
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl shrink-0">
          <DetailTabBar
            tabs={tabs}
            active={safeTab}
            onChange={setActiveTab}
            layoutId="posting-detail-tab"
            reduceMotion={reduceMotion}
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-6 py-6">
            <motion.div
              key={safeTab}
              variants={DETAIL_SECTION_VARIANTS}
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              className="flex flex-col gap-8"
              role="tabpanel"
            >
              {safeTab === 'overview' && (
                <>
                  <section>
                    <SectionLabel>
                      {persistedApplicationId ? 'Application status' : 'Company'}
                    </SectionLabel>
                    {isLoading && !resolvedCompanyName ? (
                      <Skeleton className="h-24 rounded-lg" />
                    ) : persistedApplicationId ? (
                      <div className="bg-card border-border flex flex-wrap items-center gap-x-8 gap-y-5 rounded-lg border px-6 py-5">
                        <div className="min-w-[min(100%,24rem)] flex-1">
                          <CompanyIdentity
                            name={resolvedCompanyName ?? '—'}
                            subtitle={companySubtitle}
                            logoUrl={companyProfile?.logoURL}
                            companyId={resolvedCompanyId}
                          />
                        </div>
                        <div className="ml-auto">
                          <ApplicationStageTracker
                            stage={existingApplication?.applicantStage ?? ApplicationStage.Saved}
                            stageDate={existingApplication?.updatedAt ?? new Date().toISOString()}
                            stages={PROGRESS_STAGES}
                          />
                        </div>
                      </div>
                    ) : (
                      <PostingCompanyCard
                        companyId={resolvedCompanyId}
                        companyName={resolvedCompanyName ?? '—'}
                        companySubtitle={companySubtitle}
                        companyLogoUrl={companyProfile?.logoURL}
                      />
                    )}
                  </section>

                  <section>
                    <SectionLabel>Job posting</SectionLabel>
                    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_320px]">
                      <PositionDescriptionCard
                        jobDescription={resolvedDescription}
                        benefits={resolvedBenefits}
                        isLoading={isLoading}
                        isError={isError}
                      />
                      <JobMetaCard
                        contractType={resolvedContractType}
                        location={resolvedLocation}
                        workArrangement={resolvedWorkArrangement}
                        salaryMin={resolvedSalaryMin}
                        salaryMax={resolvedSalaryMax}
                        currency={resolvedCurrency}
                        startDate={resolvedStartDate}
                        isLoading={isLoading}
                      />
                    </div>
                  </section>
                </>
              )}

              {safeTab === 'intelligence' && resolvedCompanyId && (
                <>
                  <section>
                    <SectionLabel>Company summary</SectionLabel>
                    <PostingCompanySummaryCard
                      companyId={resolvedCompanyId}
                      applicationId={persistedApplicationId}
                      isLocked={isLocked}
                    />
                  </section>
                  <section>
                    <SectionLabel>Company news</SectionLabel>
                    <PostingCompanyNewsSection
                      companyId={resolvedCompanyId}
                      applicationId={persistedApplicationId}
                    />
                  </section>
                </>
              )}

              {safeTab === 'content' && persistedApplicationId && (
                <section>
                  <SectionLabel>Notes &amp; documents</SectionLabel>
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    {applicationDetail ? (
                      <PrivateNotesCard
                        key={persistedApplicationId}
                        applicationId={persistedApplicationId}
                        initialNotes={applicationDetail.userNotes ?? ''}
                      />
                    ) : (
                      <Skeleton className="h-48 rounded-lg" />
                    )}
                    <ApplicationDocumentsCard docs={docs} />
                  </div>
                </section>
              )}
            </motion.div>
          </div>
        </div>
      </DetailPanelShell>

      <ConfirmDeleteDialog
        isOpen={deleteDialogOpen}
        onConfirm={() => {
          setDeleteDialogOpen(false);
          if (existingApplication) deleteMutation.mutate(existingApplication.id);
        }}
        onCancel={() => setDeleteDialogOpen(false)}
        localStorageKey="tenure:confirm-delete-star"
        title="Remove from board?"
        description="This will remove this posting from your Kanban board. The public job posting will remain available."
      />
    </>
  );
}
