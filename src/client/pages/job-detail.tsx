import { useState } from 'react';
import { useParams, useNavigate } from 'react-router';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '../lib/utils';
import { useBoardStore } from '../store/boardStore';
import { useKanbanBoard } from '../components/kanban/hooks/useKanbanBoard';
import { usePostingDetail } from '../components/kanban/hooks/usePostingDetail';
import { useCompanyProfile } from '../components/kanban/hooks/useCompanyProfile';
import { useCompanyNews, useCompanyNewsSummary } from '../components/kanban/hooks/useCompanyIntelligence';
import { useApplicationNews, useApplicationNewsSummary } from '../components/kanban/hooks/useApplicationNews';
import { useApplicationDetail } from '../components/kanban/hooks/useApplicationDetail';
import { useDocuments } from '../components/kanban/hooks/useDocuments';
import { useCreateApplicationMutation } from '../components/kanban/hooks/useCreateApplicationMutation';
import { useDeleteApplicationMutation } from '../components/kanban/hooks/useDeleteApplicationMutation';
import {
  SectionLabel,
  CompanyIdentity,
  DetailTabBar,
  PositionDescriptionCard,
  JobMetaCard,
  CompanySummaryCard,
  CompanyNewsGrid,
  PrivateNotesCard,
  ApplyButton,
  type DetailTab,
} from '../components/kanban/detail';
import { ApplicationDocumentsCard } from '../components/kanban/ApplicationDocumentsCard';
import { ConfirmDeleteDialog } from '../components/kanban/ConfirmDeleteDialog';
import ApplicationStageTracker from '../components/ApplicationStageTracker';
import { ApplicationStage } from '../models/application';
import { PROGRESS_STAGES, DETAIL_SECTION_VARIANTS } from '../components/kanban/types';
import { formatCompanySubtitle } from '../components/kanban/utils';

export default function JobDetailPage() {
  const { postingId } = useParams<{ postingId: string }>();
  const navigate = useNavigate();
  const cards = useBoardStore(s => s.cards);
  const reduceMotion = useReducedMotion();
  const [activeTab, setActiveTab] = useState('overview');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const { isLoading: boardLoading } = useKanbanBoard();
  const { data: detail, isLoading, isError } = usePostingDetail(postingId ?? null);

  const existingApplication = postingId
    ? Object.values(cards).flat().find(app => app.jobPostingId === postingId)
    : undefined;
  const isSaved = Boolean(existingApplication);

  const resolvedTitle = detail?.title ?? existingApplication?.jobTitle;
  const resolvedCompanyId = detail?.companyId ?? existingApplication?.companyId ?? null;
  const resolvedCompanyName = detail?.companyName ?? existingApplication?.companyName;

  const persistedApplicationId =
    existingApplication && !existingApplication.id.startsWith('optimistic-')
      ? existingApplication.id
      : undefined;

  const { data: companyProfile } = useCompanyProfile(resolvedCompanyId);
  const { data: applicationDetail } = useApplicationDetail(persistedApplicationId ?? null);
  const docs = useDocuments(persistedApplicationId ?? null);
  const companySubtitle = formatCompanySubtitle(companyProfile);

  const createMutation = useCreateApplicationMutation();
  const deleteMutation = useDeleteApplicationMutation();

  const tabs: DetailTab[] = [
    { id: 'overview', label: 'Overview' },
    ...(resolvedCompanyId ? [{ id: 'intelligence', label: 'Company Intelligence' }] : []),
    ...(persistedApplicationId ? [{ id: 'content', label: 'Your Content' }] : []),
  ];
  const safeTab = tabs.some(t => t.id === activeTab) ? activeTab : 'overview';

  const appSummary = useApplicationNewsSummary(persistedApplicationId ?? null);
  const coSummary = useCompanyNewsSummary(persistedApplicationId ? null : resolvedCompanyId);
  const { data: summaryData, isLoading: summaryLoading } = persistedApplicationId ? appSummary : coSummary;

  const appNews = useApplicationNews(persistedApplicationId ?? null);
  const coNews = useCompanyNews(persistedApplicationId ? null : resolvedCompanyId);
  const { data: news, isLoading: newsLoading, isError: newsError } = persistedApplicationId ? appNews : coNews;

  function handleSaveClick() {
    if (!postingId || !detail) return;
    if (!isSaved) {
      createMutation.mutate({
        postingId,
        applicantStage: ApplicationStage.Saved,
        posting: detail,
      });
    } else if (localStorage.getItem('tenure:confirm-delete-star') === 'true') {
      if (existingApplication) deleteMutation.mutate(existingApplication.id);
    } else {
      setDeleteDialogOpen(true);
    }
  }

  if (!postingId) {
    return <div className="p-8 text-sm text-red-400">Invalid URL.</div>;
  }

  return (
    <>
      <div className="bg-background flex min-h-[calc(100vh-var(--nav-height,0px))] flex-col">
        <div className="mx-auto w-full max-w-6xl shrink-0 px-6 pt-6 pb-4">
          <button
            onClick={() => navigate(-1)}
            className={cn(
              'mb-4 rounded-sm px-2 py-1.5 text-sm text-[rgba(17,17,17,0.6)] transition-colors hover:bg-[rgba(17,17,17,0.05)] hover:text-[#111111]',
              FOCUS_RING_CLS,
            )}
          >
            ← Back
          </button>

          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              {isLoading && !resolvedTitle ? (
                <div className="h-9 w-72 animate-pulse rounded-sm bg-[rgba(17,17,17,0.06)] motion-reduce:animate-none" />
              ) : (
                <h1 className="font-display text-3xl leading-tight font-bold text-[#111111] sm:text-4xl">
                  {resolvedTitle ?? '—'}
                </h1>
              )}
            </div>
            {!(isLoading && !resolvedTitle) && (
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={handleSaveClick}
                  disabled={
                    createMutation.isPending ||
                    deleteMutation.isPending ||
                    (!isSaved && !detail)
                  }
                  className={cn(
                    'shrink-0 rounded-sm px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-40',
                    FOCUS_RING_CLS,
                    isSaved || createMutation.isPending
                      ? 'bg-[#3B71CA] text-white hover:bg-[#3361b0]'
                      : 'border border-[#3B71CA] text-[#3B71CA] hover:bg-[#3B71CA]/5',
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
            layoutId="job-detail-tab"
            reduceMotion={reduceMotion ?? false}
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
                      {!boardLoading && persistedApplicationId ? 'Application status' : 'Company'}
                    </SectionLabel>
                    {(isLoading && !resolvedCompanyName) || boardLoading ? (
                      <div className="h-24 animate-pulse rounded-sm bg-[rgba(17,17,17,0.06)] motion-reduce:animate-none" />
                    ) : persistedApplicationId ? (
                      <div className="bg-card flex flex-wrap items-center gap-x-8 gap-y-5 rounded-sm border border-[rgba(17,17,17,0.1)] px-6 py-5">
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
                      <div className="bg-card rounded-sm border border-[rgba(17,17,17,0.1)] px-6 py-5">
                        <CompanyIdentity
                          name={resolvedCompanyName ?? '—'}
                          subtitle={companySubtitle}
                          logoUrl={companyProfile?.logoURL}
                        />
                      </div>
                    )}
                  </section>

                  <section>
                    <SectionLabel>Job posting</SectionLabel>
                    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_320px]">
                      <PositionDescriptionCard
                        jobDescription={detail?.description}
                        benefits={detail?.benefits}
                        isLoading={isLoading}
                        isError={isError}
                      />
                      <JobMetaCard
                        contractType={detail?.contractType ?? existingApplication?.contractType}
                        location={detail?.location ?? existingApplication?.location}
                        workArrangement={detail?.workArrangement ?? existingApplication?.workArrangement}
                        salaryMin={detail?.salaryMin ?? existingApplication?.salaryMin}
                        salaryMax={detail?.salaryMax ?? existingApplication?.salaryMax}
                        currency={detail?.currency ?? existingApplication?.currency}
                        startDate={detail?.startDate}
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
                    <CompanySummaryCard data={summaryData} isLoading={summaryLoading} />
                  </section>
                  <section>
                    <SectionLabel>Company news</SectionLabel>
                    <CompanyNewsGrid news={news?.articles} isLoading={newsLoading} isError={newsError} />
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
                      <div className="h-48 animate-pulse rounded-sm bg-[rgba(17,17,17,0.06)] motion-reduce:animate-none" />
                    )}
                    <ApplicationDocumentsCard docs={docs} />
                  </div>
                </section>
              )}
            </motion.div>
          </div>
        </div>
      </div>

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
