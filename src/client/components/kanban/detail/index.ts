/** @fileoverview Barrel for the shared detail-panel subcomponents consumed by ApplicationDetailPanel and PostingDetailPanel. */

export { SectionLabel, CardHeading, TextSkeleton } from './primitives';
export { DetailTabBar, type DetailTab } from './DetailTabBar';
export { CompanyAvatar, CompanyIdentity } from './CompanyIdentity';
export { DetailPanelShell } from './DetailPanelShell';
export {
  SUMMARY_PREVIEW_CHARS,
  PositionDescriptionCard,
  JobMetaCard,
  CompanySummaryCard,
  CompanyNewsGrid,
} from './CompanyCards';
export { PrivateNotesCard } from './PrivateNotesCard';
export { ApplyButton } from './ApplyButton';
