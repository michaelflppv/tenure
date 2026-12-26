import { type Request, type Response, type NextFunction } from 'express';
import { getPaymentHistory } from '../services/payment.service.js';

export async function getPaymentHistoryController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const payments = await getPaymentHistory(req.userId!);
    res.status(200).json({ data: payments, error: null });
  } catch (err) {
    next(err);
  }
}
