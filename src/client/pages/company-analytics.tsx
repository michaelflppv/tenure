/**
 * @fileoverview Company Analytics section — wraps the analytics dashboard for the owner.
 */

import { useAuth } from '../hooks/useAuth';
import { useSubscriptionStatus } from '../hooks/useCheckout';
import { isPremiumActive } from '../models/subscription';
import CompanyAnalytics from '@/components/analytics-dashboard/CompanyAnalytics';
import { AnalyticsLockedPanel } from '@/components/analytics-dashboard/AnalyticsLockedPanel';

export default function CompanyAnalyticsPage() {
  const { user } = useAuth();
  const { data: subscription, isLoading: isSubLoading } = useSubscriptionStatus();

  if (!user || isSubLoading) {
    return <p className="text-smoke text-sm">Loading…</p>;
  }

  if (!isPremiumActive(subscription)) {
    return <AnalyticsLockedPanel />;
  }

  return <CompanyAnalytics companyId={user.userId} />;
}
