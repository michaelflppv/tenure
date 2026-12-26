/** @fileoverview Company avatar and identity header row shared by both detail panels. */

import { useState } from 'react';
import { useNavigate } from 'react-router';
import { cn, FOCUS_RING_CLS } from '@/lib/utils';
import { PersonIcon } from '@/components/ui/person-icon';

export function CompanyAvatar({
  name,
  logoUrl,
  size = 'md',
}: {
  name: string;
  /** Company-uploaded logo URL. When present and loadable, replaces the monogram placeholder. */
  logoUrl?: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  // Fall back to the person glyph if the logo is missing or fails to load.
  const [logoFailed, setLogoFailed] = useState(false);
  // Reset the failure flag when the company (logo URL) changes so a new logo retries loading.
  const [lastLogoUrl, setLastLogoUrl] = useState(logoUrl);
  if (logoUrl !== lastLogoUrl) {
    setLastLogoUrl(logoUrl);
    setLogoFailed(false);
  }
  const showLogo = Boolean(logoUrl) && !logoFailed;
  const sizeClass =
    size === 'sm'
      ? 'h-8 w-8 text-sm'
      : size === 'lg'
        ? 'h-14 w-14 text-2xl'
        : 'h-10 w-10 text-base';
  return (
    <div
      className={cn(
        'flex shrink-0 items-center justify-center overflow-hidden rounded-lg font-semibold',
        sizeClass,
        showLogo ? 'bg-white' : 'bg-sand text-smoke',
      )}
    >
      {showLogo ? (
        <img
          src={logoUrl}
          alt={`${name} logo`}
          className="h-full w-full object-cover"
          onError={() => setLogoFailed(true)}
        />
      ) : (
        <PersonIcon className="size-1/2" />
      )}
    </div>
  );
}

/**
 * Company avatar paired with its name and "industry • location • size" subtitle.
 * Shared by both detail panels' company header rows. The caller supplies any
 * surrounding card chrome via `className`.
 */
export function CompanyIdentity({
  name,
  subtitle,
  logoUrl,
  companyId,
  className,
}: {
  name: string;
  subtitle?: string;
  logoUrl?: string;
  /** When provided, the identity row becomes a button linking to the company's public profile. */
  companyId?: string | null;
  className?: string;
}) {
  const navigate = useNavigate();
  const content = (
    <>
      <CompanyAvatar name={name} logoUrl={logoUrl} />
      <div className="min-w-0 flex-1">
        <p className="font-display truncate text-xl font-bold text-[#121212]">{name}</p>
        {subtitle && <p className="text-xs break-words whitespace-normal text-[#616161]">{subtitle}</p>}
      </div>
    </>
  );

  if (!companyId) {
    return <div className={cn('flex max-w-full min-w-0 items-center gap-3', className)}>{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={event => {
        event.stopPropagation();
        navigate(`/companies/${companyId}`);
      }}
      className={cn(
        'flex max-w-full min-w-0 cursor-pointer items-center gap-3 text-left transition-opacity hover:opacity-80',
        FOCUS_RING_CLS,
        className,
      )}
    >
      {content}
    </button>
  );
}
