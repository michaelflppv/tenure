import { api } from '../lib/apiClient';

export interface PaymentLedgerEntry {
  _id: string;
  stripeSessionId: string;
  companyId: string;
  purchaseType: 'CompanySubscription' | 'JobPromotion';
  amountTotal: number;
  currency: string;
  jobPostingId?: string;
  createdAt: string;
}

export const getPaymentHistory = async (): Promise<PaymentLedgerEntry[]> => {
  const { data } = await api.get<{ data: PaymentLedgerEntry[] }>('/payments');
  return data;
};
