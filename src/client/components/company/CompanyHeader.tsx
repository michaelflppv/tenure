import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { cn } from '@/lib/utils';
import { PersonIcon } from '@/components/ui/person-icon';
import { SECONDARY_BTN_CLS } from '@/components/company/types';
import { CompanyImageUpload } from '@/components/company/CompanyImageUpload';
import type { CompanyProfile } from '@/models/auth';

interface CompanyHeaderProps {
  profile: CompanyProfile;
  isOwner?: boolean;
  onEditClick?: () => void;
}

export default function CompanyHeader({
  profile,
  isOwner = false,
  onEditClick,
}: CompanyHeaderProps) {
  const subtitle = [profile.industry, profile.headquarterLocation, profile.employeeRange]
    .filter(Boolean)
    .join(' · ');

  return (
    <div>
      {/* Banner — owner can change it inline; visitors see it static */}
      {isOwner ? (
        <CompanyImageUpload kind="banner" profile={profile} />
      ) : (
        <div className="bg-sand h-40 w-full overflow-hidden rounded-lg">
          {profile.bannerImageURL && (
            <img src={profile.bannerImageURL} alt="Banner" className="h-full w-full object-cover" />
          )}
        </div>
      )}

      {/* Logo + identity + edit */}
      <div className="flex items-end justify-between gap-4 px-1 pt-4">
        <div className="flex items-end gap-4">
          {isOwner ? (
            <CompanyImageUpload kind="logo" profile={profile} />
          ) : (
            <Avatar className="border-paper bg-paper size-16 rounded-lg border-2 after:rounded-lg">
              {profile.logoURL && (
                <AvatarImage src={profile.logoURL} alt="Logo" className="rounded-lg object-cover" />
              )}
              <AvatarFallback className="bg-sand text-smoke rounded-lg">
                <PersonIcon className="size-7" />
              </AvatarFallback>
            </Avatar>
          )}

          <div className="mb-1 min-w-0">
            <h1 className="font-display text-ink truncate text-xl font-bold">
              {profile.companyName}
            </h1>
            {subtitle && <p className="text-smoke truncate text-xs">{subtitle}</p>}
          </div>
        </div>

        {isOwner && (
          <button
            type="button"
            onClick={onEditClick}
            className={cn(SECONDARY_BTN_CLS, 'mb-1 shrink-0 rounded-full px-4')}
          >
            Edit profile
          </button>
        )}
      </div>
    </div>
  );
}
