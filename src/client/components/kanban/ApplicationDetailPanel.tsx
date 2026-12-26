/**
 * @fileoverview Full-screen animated detail panel for a tracked application.
 */

import { useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils.ts';
import { Skeleton } from '@/components/ui/skeleton';
import { useBoardStore } from '@/store/boardStore.ts';
import { useApplicationDetail } from '@/components/kanban/hooks/useApplicationDetail';
import { useCompanyProfile } from '@/components/kanban/hooks/useCompanyProfile';
import { useDocuments } from '@/components/kanban/hooks/useDocuments';
import {
  useApplicationNews,
  useApplicationNewsSummary,
} from '@/components/kanban/hooks/useApplicationNews';
import { useSubscriptionStatus } from '@/hooks/useCheckout';
import { isPremiumActive } from '@/models/subscription';
import { ApplicationStage } from '@/models/application';
import { PROGRESS_STAGES, DETAIL_SECTION_VARIANTS } from '@/components/kanban/types';
import { formatCompanySubtitle } from '@/components/kanban/utils';
import { formatDateTimeRange } from '@/utils/formatDate';
import type { Appointment } from '@/models/appointment';
import ApplicationStageTracker from '@/components/ApplicationStageTracker';
import { ApplicationDocumentsCard } from '@/components/kanban/ApplicationDocumentsCard';
import {
  SectionLabel,
  CompanyIdentity,
  DetailPanelShell,
  PositionDescriptionCard,
  JobMetaCard,
  CompanySummaryCard,
  CompanyNewsGrid,
  PrivateNotesCard,
  ApplyButton,
  DetailTabBar,
  type DetailTab,
} from '@/components/kanban/detail';
import { ConfirmDeleteDialog } from '@/components/kanban/ConfirmDeleteDialog';
import { useDeleteApplicationMutation } from '@/components/kanban/hooks/useDeleteApplicationMutation';
import { DigestPreferenceControl } from '@/components/kanban/DigestPreferenceControl';
import { EmailCommunicationCard } from '@/components/kanban/EmailCommunicationCard';
import { TerminalStateAlert } from './TerminalStateAlert';

/** Tab definitions for the application detail view. */
const APPLICATION_TABS: DetailTab[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'intelligence', label: 'Company Intelligence' },
  { id: 'content', label: 'Your Content' },
];

function ApplicationStatusCard({
  stage,
  companyId,
  companyName,
  companySubtitle,
  companyLogoUrl,
  savedAt,
}: {
  stage: string;
  companyId?: string | null;
  companyName: string;
  companySubtitle?: string;
  companyLogoUrl?: string;
  savedAt: string;
}) {
  return (
    <div className="bg-card border-border flex flex-wrap items-center gap-x-8 gap-y-5 rounded-lg border px-6 py-5">
      <div className="min-w-[min(100%,24rem)] flex-1">
        <CompanyIdentity
          name={companyName}
          subtitle={companySubtitle}
          logoUrl={companyLogoUrl}
          companyId={companyId}
          className="mb-1"
        />
      </div>

      <div className="flex basis-full justify-center min-[56rem]:ml-auto min-[56rem]:basis-auto">
        <ApplicationStageTracker stage={stage} stageDate={savedAt} stages={PROGRESS_STAGES} />
      </div>
    </div>
  );
}

/** Read-only appointment card shown in the applicant detail panel after the company sends it. */
function AppointmentReadCard({
  appointment,
  companyEmail,
}: {
  appointment: Appointment;
  companyEmail?: string;
}) {
  return (
    <div className="bg-card border-border rounded-lg border p-5">
      <p className="font-display mb-3 text-base font-semibold text-[#121212]">
        {appointment.title}
      </p>
      <div className="flex flex-col gap-1.5 text-sm text-[#616161]">
        <span>{formatDateTimeRange(appointment.startDateTime, appointment.endDateTime)}</span>
        {appointment.location && <span>{appointment.location}</span>}
        {appointment.callLink && (
          <a
            href={appointment.callLink}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#18181b] underline-offset-2 hover:underline"
          >
            Join call
          </a>
        )}
        {companyEmail && (
          <a
            href={`mailto:${companyEmail}`}
            className="mt-1 text-sm text-[#18181b] underline-offset-2 hover:underline"
          >
            {companyEmail}
          </a>
        )}
      </div>
    </div>
  );
}

function ApplicationSummaryCard({
  applicationId,
  isLocked,
}: {
  applicationId: string;
  isLocked: boolean;
}) {
  const { data, isLoading } = useApplicationNewsSummary(applicationId, !isLocked);
  return <CompanySummaryCard data={data} isLoading={isLoading} showFooter isLocked={isLocked} />;
}

function CompanyNewsSection({ applicationId }: { applicationId: string }) {
  const { data: newsResult, isLoading } = useApplicationNews(applicationId);
  return (
    <CompanyNewsGrid
      news={newsResult?.articles}
      isLoading={isLoading}
      isLimited={newsResult?.isLimited}
      totalCount={newsResult?.totalCount}
    />
  );
}

/** Full-screen detail panel for the selected application. */
export function ApplicationDetailPanel() {
  const selectedApplicationId = useBoardStore(s => s.selectedApplicationId);
  const selectApplication = useBoardStore(s => s.selectApplication);
  const { data: detail, isLoading } = useApplicationDetail(selectedApplicationId);
  const { data: companyProfile } = useCompanyProfile(detail?.companyId ?? null);
  const { data: subscription, isLoading: isSubLoading } = useSubscriptionStatus();
  // Default to unlocked while the subscription status is still loading, so a
  // Premium user never sees the locked placeholder.
  const isLocked = !isSubLoading && !isPremiumActive(subscription);

  const companySubtitle = formatCompanySubtitle(companyProfile);

  const docs = useDocuments(selectedApplicationId);

  const deleteMutation = useDeleteApplicationMutation();
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const reduceMotion = useReducedMotion();

  // Reset to the first tab whenever a different application is opened.
  const [lastApplicationId, setLastApplicationId] = useState(selectedApplicationId);
  if (selectedApplicationId !== lastApplicationId) {
    setLastApplicationId(selectedApplicationId);
    setActiveTab('overview');
  }

  function handleStarClick() {
    if (localStorage.getItem('tenure:confirm-delete-star') === 'true') {
      if (selectedApplicationId) deleteMutation.mutate(selectedApplicationId);
    } else {
      setDeleteDialogOpen(true);
    }
  }

  return (
    <>
      <DetailPanelShell
        isOpen={Boolean(selectedApplicationId)}
        ariaLabel="Application detail"
        onBack={() => selectApplication(null)}
      >
        <div className="mx-auto w-full max-w-6xl shrink-0 px-6 pt-6 pb-4">
          <div className="flex items-start gap-4">
            <div className="min-w-0 flex-1">
              {isLoading ? (
                <Skeleton className="h-9 w-72 rounded-lg" />
              ) : (
                <h1 className="font-serif text-3xl leading-tight tracking-[-0.02em] text-[#121212] sm:text-4xl">
                  {detail?.jobTitle ?? '—'}
                </h1>
              )}
            </div>
            {!isLoading && (
              <div className="flex shrink-0 items-center gap-3">
                <button
                  onClick={handleStarClick}
                  disabled={deleteMutation.isPending}
                  className={cn(
                    'border-border shrink-0 rounded-full border px-3 py-1.5 text-sm font-medium text-[#616161] transition-colors hover:bg-red-50 hover:text-red-700 disabled:opacity-40',
                    FOCUS_RING_CLS,
                  )}
                >
                  Remove
                </button>
                {selectedApplicationId && detail?.applicantStage === ApplicationStage.Saved && (
                  <ApplyButton
                    applicationId={selectedApplicationId}
                    submittedAt={detail?.submittedAt}
                  />
                )}
              </div>
            )}
          </div>
        </div>

        <div className="mx-auto w-full max-w-6xl shrink-0">
          <DetailTabBar
            tabs={APPLICATION_TABS}
            active={activeTab}
            onChange={setActiveTab}
            layoutId="application-detail-tab"
            reduceMotion={reduceMotion}
          />
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto w-full max-w-6xl px-6 py-6">
            <motion.div
              key={activeTab}
              variants={DETAIL_SECTION_VARIANTS}
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              className="flex flex-col gap-8"
              role="tabpanel"
            >
              {activeTab === 'overview' && (
                <>
                  <section>
                    <SectionLabel>Application status</SectionLabel>
                    {isLoading ? (
                      <Skeleton className="h-24 rounded-lg" />
                    ) : (
                      <ApplicationStatusCard
                        stage={detail?.applicantStage ?? ApplicationStage.Saved}
                        companyId={detail?.companyId}
                        companyName={detail?.companyName ?? '—'}
                        companySubtitle={companySubtitle}
                        companyLogoUrl={companyProfile?.logoURL}
                        savedAt={detail?.updatedAt ?? new Date().toISOString()}
                      />
                    )}
                  </section>

                  {detail && detail.appointments.length > 0 && (
                    <section>
                      <SectionLabel>Interview Appointment</SectionLabel>
                      <div className="flex flex-col gap-4">
                        {detail.appointments.map(apt => (
                          <AppointmentReadCard
                            key={apt.id}
                            appointment={apt}
                            companyEmail={detail?.companyContactEmail}
                          />
                        ))}
                      </div>
                    </section>
                  )}

                  <TerminalStateAlert
                    stage={detail?.companyStage}
                    companyName={detail?.companyName ?? ''}
                    companyContactEmail={detail?.companyContactEmail}
                  />

                  <section>
                    <SectionLabel>Job posting</SectionLabel>
                    <div className="grid grid-cols-1 items-start gap-4 lg:grid-cols-[1fr_320px]">
                      <PositionDescriptionCard
                        jobDescription={detail?.jobDescription}
                        benefits={detail?.benefits}
                        isLoading={isLoading}
                      />
                      <JobMetaCard
                        contractType={detail?.contractType}
                        location={detail?.location}
                        workArrangement={detail?.workArrangement}
                        salaryMin={detail?.salaryMin}
                        salaryMax={detail?.salaryMax}
                        currency={detail?.currency}
                        startDate={detail?.startDate}
                        savedAt={detail?.updatedAt ?? new Date().toISOString()}
                        isLoading={isLoading}
                      />
                    </div>
                  </section>
                </>
              )}

              {activeTab === 'intelligence' && selectedApplicationId && (
                <>
                  <section>
                    <SectionLabel>News digest</SectionLabel>
                    <DigestPreferenceControl />
                  </section>
                  <section>
                    <SectionLabel>Company summary</SectionLabel>
                    <ApplicationSummaryCard
                      applicationId={selectedApplicationId}
                      isLocked={isLocked}
                    />
                  </section>
                  <section>
                    <SectionLabel>Company news</SectionLabel>
                    <CompanyNewsSection applicationId={selectedApplicationId} />
                  </section>
                </>
              )}

              {activeTab === 'content' && (
                <>
                  <section>
                    <SectionLabel>Notes &amp; documents</SectionLabel>
                    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                      {selectedApplicationId && !isLoading ? (
                        <PrivateNotesCard
                          key={selectedApplicationId}
                          applicationId={selectedApplicationId}
                          initialNotes={detail?.userNotes ?? ''}
                        />
                      ) : (
                        <Skeleton className="h-48 rounded-lg" />
                      )}
                      <ApplicationDocumentsCard docs={docs} />
                    </div>
                  </section>

                  {selectedApplicationId && companyProfile && detail && (
                    <section>
                      <SectionLabel>Communication</SectionLabel>
                      <EmailCommunicationCard
                        applicationId={selectedApplicationId}
                        recipientLabel={companyProfile.companyName}
                        postingTitle={detail.jobTitle ?? ''}
                      />
                    </section>
                  )}
                </>
              )}
            </motion.div>
          </div>
        </div>
      </DetailPanelShell>

      <ConfirmDeleteDialog
        isOpen={deleteDialogOpen}
        onConfirm={() => {
          setDeleteDialogOpen(false);
          if (selectedApplicationId) deleteMutation.mutate(selectedApplicationId);
        }}
        onCancel={() => setDeleteDialogOpen(false)}
        localStorageKey="tenure:confirm-delete-star"
      />
    </>
  );
}
