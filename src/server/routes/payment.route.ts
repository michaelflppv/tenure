import { Router } from 'express';
import { getPaymentHistoryController } from '../controllers/payment.controller.js';
import { checkAuthentication, requireRole } from '../middlewares.js';
import { UserRole } from '../types/enums.js';

export const paymentRouter = Router();

paymentRouter.get(
  '/',
  checkAuthentication,
  requireRole(UserRole.Company, UserRole.Applicant),
  getPaymentHistoryController,
);
