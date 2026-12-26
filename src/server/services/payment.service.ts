import { PaymentLedger, type IPaymentLedger } from '../models/index.js';

export async function getPaymentHistory(userId: string): Promise<IPaymentLedger[]> {
  return await PaymentLedger.find({ userId }).sort({ createdAt: -1 });
}
