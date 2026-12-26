/**
 * @fileoverview Reusable read-only field designed for applicant personal information card..
 */

interface ProfileInfoItemProps {
  label: string;
  value?: string;
}

/** Displays one profile field as a label + value tile. */
export function ProfileInfoItem({ label, value }: ProfileInfoItemProps) {
  return (
    <div className="bg-card border-border min-w-0 rounded-lg border p-3">
      <p className="font-display text-xs tracking-wide text-[#616161] uppercase">{label}</p>
      <p className="mt-1 truncate text-sm font-medium text-[#121212]">{value || 'Not provided'}</p>
    </div>
  );
}
