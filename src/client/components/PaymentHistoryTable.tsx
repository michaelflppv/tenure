import type { PaymentLedgerEntry } from '../api/payment';
import { formatDate } from '../utils/formatDate';

export interface PaymentHistoryTableProps {
  payments: PaymentLedgerEntry[];
  isLoading: boolean;
}

function formatPurchaseType(type: string): string {
  switch (type) {
    case 'CompanySubscription':
      return 'Company Subscription';
    case 'ApplicantSubscription':
      return 'Applicant Subscription';
    case 'JobPromotion':
      return 'Job Promotion';
    default:
      return type;
  }
}

export function PaymentHistoryTable({ payments, isLoading }: PaymentHistoryTableProps) {
  if (isLoading) {
    return <p className="text-sm text-[#616161]">Loading payment history…</p>;
  }

  if (!payments || payments.length === 0) {
    return (
      <div className="bg-card border-border rounded-lg border p-6 text-center text-sm text-[#616161]">
        No payments recorded yet.
      </div>
    );
  }

  return (
    <div className="bg-card border-border overflow-x-auto rounded-lg border">
      <table className="min-w-full divide-y divide-[#e8e8e6] text-left text-sm text-[#616161]">
        <thead className="font-display bg-sand text-xs tracking-widest text-[#616161] uppercase">
          <tr>
            <th className="px-6 py-4 font-semibold">Date</th>
            <th className="px-6 py-4 font-semibold">Type</th>
            <th className="px-6 py-4 font-semibold">Amount</th>
            <th className="px-6 py-4 font-semibold">Reference</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e8e8e6]">
          {payments.map(p => (
            <tr key={p._id} className="hover:bg-sand transition-colors">
              <td className="px-6 py-4 font-medium whitespace-nowrap text-[#121212] tabular-nums">
                {formatDate(p.createdAt)}
              </td>
              <td className="px-6 py-4 whitespace-nowrap">{formatPurchaseType(p.purchaseType)}</td>
              <td className="px-6 py-4 font-medium whitespace-nowrap text-[#3B71CA] tabular-nums">
                {(p.amountTotal / 100).toLocaleString('en-US', {
                  style: 'currency',
                  currency: p.currency,
                })}
              </td>
              <td className="px-6 py-4 font-mono text-xs whitespace-nowrap text-[#616161]">
                {p.stripeSessionId}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
