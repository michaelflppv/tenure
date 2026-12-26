/**
 * @fileoverview Banner at the top of the applicant profile page showing
 * the avatar, display name, subscription badge, and editable slogan.
 */

import type { ApplicantProfile } from '../../models/applicantProfile';
import { EditableSlogan } from './EditableSlogan';
import { ProfilePictureUpload } from './ProfilePictureUpload';
import { FreeSubscriptionBadge, PremiumSubscriptionBadge } from './SubscriptionBadge';

type SubscriptionBadgeType = 'premium' | 'free';

interface ProfileHeaderProps {
  profile?: ApplicantProfile | null;
  displayName: string;
  initials: string;
  slogan?: string;
  subscriptionBadge?: SubscriptionBadgeType;
}

export function ProfileHeader({
  profile,
  displayName,
  initials,
  slogan = 'Open to opportunities',
  subscriptionBadge,
}: ProfileHeaderProps) {
  return (
    <section className="bg-card border-border rounded-lg border p-6">
      <p className="font-display mb-4 text-xs tracking-widest text-[#616161] uppercase">
        [ Profile ]
      </p>
      <div className="flex min-w-0 items-start gap-4">
        <ProfilePictureUpload
          profilePictureURL={profile?.profilePictureURL}
          displayName={displayName}
          initials={initials}
        />
        <div className="min-w-0 pt-1">
          <div className="flex min-w-0 flex-wrap items-center gap-2">
            <h1 className="truncate font-serif text-2xl font-bold text-[#121212]">{displayName}</h1>
            {subscriptionBadge === 'premium' && <PremiumSubscriptionBadge />}
            {subscriptionBadge === 'free' && <FreeSubscriptionBadge />}
          </div>
          <EditableSlogan profile={profile} fallbackSlogan={slogan} />
        </div>
      </div>
    </section>
  );
}
