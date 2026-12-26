/**
 * @fileoverview Full-screen overlay component for reviewing a single incoming application.
 */

import { useState, useEffect } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PRIMARY_BTN_CLS } from '@/components/company/types';
import {
  SECTION_LABEL_CLS,
  DETAIL_SECTION_VARIANTS,
  EASING_STANDARD,
} from '@/components/kanban/types';
import { DetailTabBar, type DetailTab } from '@/components/kanban/detail';
import ApplicationStageTracker from '@/components/ApplicationStageTracker';
import { AppointmentFormSection } from './AppointmentFormSection';
import { RejectConfirmDialog } from './RejectConfirmDialog';
import { EmailCommunicationCard } from '@/components/kanban/EmailCommunicationCard';
import { CompanyStage } from '@/models/companyApplications';
import type { IncomingApplicationItem } from '@/models/companyApplications';
import { COMPANY_STAGES, ADVANCE_ACTION } from './types';
import { DocumentCard } from './DocumentCard';
import { PersonalInfoSection } from './PersonalInfoSection';
import { useApplicationActions } from './hooks/useApplicationActions';
import { formatDate } from '@/utils/formatDate';

interface ApplicantFullScreenViewProps {
  applications: IncomingApplicationItem[];
  initialIndex: number;
  postingTitle: string;
  postingId: string;
  onClose: () => void;
}

/** Section tabs dividing the applicant review into focused panels. */
const TABS: DetailTab[] = [
  { id: 'personal', label: 'Personal Information' },
  { id: 'interview', label: 'Interview' },
  { id: 'communication', label: 'Communication' },
];

/** Content variants for directional slide animation between applicants. */
const contentVariants = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 40 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: -dir * 40 }),
};

export default function ApplicantFullScreenView({
  applications,
  initialIndex,
  postingTitle,
  postingId,
  onClose,
}: ApplicantFullScreenViewProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [direction, setDirection] = useState(0);
  const [rejectDialogOpen, setRejectDialogOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('personal');
  const reduceMotion = useReducedMotion();
  const { isAdvancing, advanceStage, isRejecting, reject, downloadDocument } =
    useApplicationActions(postingId);

  const total = applications.length;
  // Derive a clamped cursor during render rather than storing it: advancing or
  // rejecting an applicant can remove it from a filtered list, shrinking
  // `applications` under a stale `currentIndex`.
  const safeIndex = total > 0 ? Math.min(currentIndex, total - 1) : 0;
  const currentItem = applications[safeIndex];

  /** Rejects the current application and closes the dialog on success. */
  async function handleReject() {
    if (!currentItem) return;
    const succeeded = await reject(currentItem.applicationId);
    if (succeeded) setRejectDialogOpen(false);
  }

  function goNext() {
    setDirection(1);
    setCurrentIndex(i => Math.min(i + 1, total - 1));
  }

  function goPrev() {
    setDirection(-1);
    setCurrentIndex(i => Math.max(i - 1, 0));
  }

  // Close the overlay once the last applicant leaves the list (e.g. the only
  // applicant was rejected). `onClose` is the parent's handler, not local state.
  useEffect(() => {
    if (total === 0) onClose();
  }, [total, onClose]);

  useEffect(() => {
    function handleKey(e: KeyboardEvent) {
      if (e.key === 'ArrowLeft') {
        setDirection(-1);
        setCurrentIndex(i => Math.max(i - 1, 0));
      } else if (e.key === 'ArrowRight') {
        setDirection(1);
        setCurrentIndex(i => Math.min(i + 1, total - 1));
      }
    }
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [total]);

  // With an empty list this render runs before the close effect above fires;
  // render nothing rather than dereference a missing card.
  if (!currentItem) return null;

  const { applicant, documents, submittedAt, companyStage } = currentItem;
  const fullName = `${applicant.firstName} ${applicant.lastName}`.trim();

  const advanceAction = companyStage ? ADVANCE_ACTION[companyStage] : undefined;

  // Interview scheduling is available once the applicant moves past the early stages.
  const canSchedule =
    !!companyStage && companyStage !== CompanyStage.New && companyStage !== CompanyStage.Reviewing;

  return (
    <>
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={reduceMotion ? { duration: 0 } : { duration: 0.5, ease: EASING_STANDARD }}
        className="bg-canvas fixed inset-0 z-100 flex flex-col overflow-hidden"
      >
        {/* Back bar — covers the global Tenure/logout nav while reviewing an application */}
        <div className="border-border bg-paper flex shrink-0 items-center border-b px-6 py-3">
          <button
            onClick={onClose}
            className={cn(
              'font-display text-smoke hover:text-ink inline-flex items-center text-sm transition-colors',
              FOCUS_RING_CLS,
            )}
          >
            Back to Profile
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-4xl px-6 py-8">
            {/* Job title — stays fixed while applicant content animates */}
            <h1 className="text-ink mb-6 font-serif text-3xl font-bold">{postingTitle}</h1>

            {/* Persistent applicant header — slides directionally on prev/next */}
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={safeIndex}
                custom={direction}
                variants={contentVariants}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ type: 'spring', stiffness: 300, damping: 30 }}
                className="border-border bg-paper rounded-lg border p-6"
              >
                {/* Top row: submitted badge + navigation */}
                <div className="mb-4 flex items-center justify-between">
                  <span className="font-display border-border bg-sand text-smoke rounded-full border px-2.5 py-1 text-xs">
                    Submitted {formatDate(submittedAt)}
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={goPrev}
                      disabled={safeIndex === 0}
                      aria-label="Previous applicant"
                      className={cn(
                        'border-border text-smoke hover:text-ink flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30',
                        FOCUS_RING_CLS,
                      )}
                    >
                      ←
                    </button>
                    <span className="text-smoke min-w-14 text-center text-xs">
                      {safeIndex + 1} of {total}
                    </span>
                    <button
                      onClick={goNext}
                      disabled={safeIndex === total - 1}
                      aria-label="Next applicant"
                      className={cn(
                        'border-border text-smoke hover:text-ink flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-30',
                        FOCUS_RING_CLS,
                      )}
                    >
                      →
                    </button>
                  </div>
                </div>

                {/* Applicant name */}
                <h2 className="text-ink mb-5 font-serif text-4xl font-bold">{fullName}</h2>

                {/* Stage tracker + action buttons */}
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <ApplicationStageTracker
                    stage={companyStage}
                    stageDate={submittedAt}
                    stages={COMPANY_STAGES}
                  />

                  <div className="flex shrink-0 items-center gap-2">
                    {/* Terminal state badges */}
                    {companyStage === CompanyStage.Rejected && (
                      <span className="font-display rounded-full bg-red-100 px-3 py-1 text-sm font-medium text-red-700">
                        Rejected
                      </span>
                    )}
                    {companyStage === CompanyStage.Withdrawn && (
                      <span className="font-display bg-sand text-smoke rounded-full px-3 py-1 text-sm font-medium">
                        Withdrawn
                      </span>
                    )}
                    {companyStage === CompanyStage.Offer && (
                      <span className="font-display bg-data/10 text-data rounded-full px-3 py-1 text-sm font-medium">
                        Offer Extended
                      </span>
                    )}

                    {/* Active stage: advance + reject buttons */}
                    {advanceAction && (
                      <>
                        <button
                          onClick={() => advanceStage(currentItem.applicationId, advanceAction.to)}
                          disabled={isAdvancing}
                          className={cn(
                            PRIMARY_BTN_CLS,
                            'bg-charcoal hover:bg-charcoal/90 rounded-full',
                          )}
                        >
                          {isAdvancing ? 'Advancing…' : advanceAction.label}
                        </button>
                        <button
                          onClick={() => setRejectDialogOpen(true)}
                          disabled={isAdvancing}
                          className={cn(
                            'font-display bg-paper rounded-full border border-red-300 px-4 py-2 text-sm font-medium text-red-600 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50',
                            FOCUS_RING_CLS,
                          )}
                        >
                          Reject
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Section tabs */}
            <div className="mt-6">
              <DetailTabBar
                tabs={TABS}
                active={activeTab}
                onChange={setActiveTab}
                layoutId="applicant-detail-tab"
                reduceMotion={reduceMotion}
              />
            </div>

            {/* Tab content */}
            <motion.div
              key={activeTab}
              variants={DETAIL_SECTION_VARIANTS}
              initial={reduceMotion ? false : 'hidden'}
              animate="visible"
              role="tabpanel"
              className="mt-6 flex flex-col gap-4"
            >
              {activeTab === 'personal' && (
                <>
                  <PersonalInfoSection applicant={applicant} postingTitle={postingTitle} />

                  {/* Documents — keyed on applicationId so download states reset on navigation */}
                  <div
                    key={currentItem.applicationId}
                    className="border-border bg-paper rounded-lg border p-6"
                  >
                    <h3 className={cn(SECTION_LABEL_CLS, 'mb-5')}>Documents</h3>
                    {documents.length === 0 ? (
                      <p className="text-smoke text-sm">No documents submitted.</p>
                    ) : (
                      <div className="grid grid-cols-3 gap-4">
                        {documents.map(doc => (
                          <DocumentCard
                            key={doc.id}
                            doc={doc}
                            onDownload={() =>
                              downloadDocument(currentItem.applicationId, doc.id, doc.fileName)
                            }
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </>
              )}

              {activeTab === 'interview' &&
                (canSchedule ? (
                  <AppointmentFormSection
                    applicationId={currentItem.applicationId}
                    postingId={postingId}
                    isEditable={companyStage === CompanyStage.Interview}
                  />
                ) : (
                  <div className="border-border bg-paper rounded-lg border p-6">
                    <p className="text-smoke text-sm">
                      Interview scheduling becomes available once the applicant reaches the
                      Interview stage.
                    </p>
                  </div>
                ))}

              {activeTab === 'communication' && (
                <EmailCommunicationCard
                  applicationId={currentItem.applicationId}
                  recipientLabel={fullName}
                  postingTitle={postingTitle}
                />
              )}
            </motion.div>
          </div>
        </div>
      </motion.div>

      {/* Rejection confirmation dialog — rendered outside the scroll container so it
          always appears centred in the viewport regardless of scroll position. */}
      <RejectConfirmDialog
        isOpen={rejectDialogOpen}
        applicantName={fullName}
        isPending={isRejecting}
        onConfirm={handleReject}
        onCancel={() => setRejectDialogOpen(false)}
      />
    </>
  );
}
