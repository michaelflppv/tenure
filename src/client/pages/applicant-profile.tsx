/**
 * @fileoverview Applicant profile page — assembles the profile header,
 * application workspace, interview invitations, personal info card, and
 * submitted documents.
 */

import { motion, useReducedMotion, type Variants } from 'framer-motion';
import { ApplicationWorkspaceCard } from '../components/applicant-profile/ApplicationWorkspaceCard';
import { InterviewInvitationsCard } from '../components/applicant-profile/InterviewInvitationsCard';
import { PersonalInfoCard } from '../components/applicant-profile/PersonalInfoCard';
import { ProfileHeader } from '../components/applicant-profile/ProfileHeader';
import { SubmittedDocumentsCard } from '../components/applicant-profile/SubmittedDocumentsCard';
import { useAuth } from '../hooks/useAuth';
import { useSubscriptionStatus } from '../hooks/useCheckout';
import type { ApplicantProfile } from '../models/applicantProfile';
import { isPremiumActive as checkIsPremiumActive } from '../models/subscription';

export default function ApplicantProfilePage() {
  const { user } = useAuth();
  const { data: subscription } = useSubscriptionStatus();
  const reduceMotion = useReducedMotion();
  const profile = user?.profile as ApplicantProfile | null | undefined;

  const displayName =
    [profile?.firstName, profile?.lastName].filter(Boolean).join(' ') || 'Applicant';
  const initials =
    [profile?.firstName, profile?.lastName]
      .filter(Boolean)
      .map(n => n!.charAt(0).toUpperCase())
      .join('') ||
    user?.email?.charAt(0).toUpperCase() ||
    'A';

  const isPremiumActive = checkIsPremiumActive(subscription);
  const subscriptionBadge = isPremiumActive ? 'premium' : 'free';

  // Staggered editorial entrance, suppressed under reduced-motion.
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
      className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-6 pb-12"
    >
      <motion.div variants={item}>
        <ProfileHeader
          profile={profile}
          displayName={displayName}
          initials={initials}
          subscriptionBadge={subscriptionBadge}
        />
      </motion.div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
        <div className="flex flex-col gap-6">
          <motion.div variants={item}>
            <ApplicationWorkspaceCard />
          </motion.div>
          <motion.div variants={item}>
            <InterviewInvitationsCard />
          </motion.div>
        </div>

        <motion.aside variants={item} className="flex flex-col gap-6">
          <PersonalInfoCard user={user} profile={profile} />
          <SubmittedDocumentsCard documents={profile?.documents} />
        </motion.aside>
      </div>
    </motion.div>
  );
}
