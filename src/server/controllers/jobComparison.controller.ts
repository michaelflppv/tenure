/**
 * @fileoverview HTTP request handlers for the `/api/v1/job-comparison` endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import {
  getJobComparisonSelection,
  updateJobComparisonSelection,
} from '../services/jobComparison.service.js';
import type { UpdateJobComparisonSelectionBody } from '../validation/jobComparison.validation.js';

/** 
 * Handles `GET /api/v1/job-comparison`. 
 * Returns the applicant's persisted comparison selection. 
 */
export async function getJobComparisonSelectionController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const selection = await getJobComparisonSelection(req.userId!);
    res.status(200).json({ data: selection, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PUT /api/v1/job-comparison`.
 * Replaces the applicant's persisted comparison selection. 
 */
export async function updateJobComparisonSelectionController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { applicationIds } = req.body as UpdateJobComparisonSelectionBody;
    const selection = await updateJobComparisonSelection(
      req.userId!,
      applicationIds,
      req.subscription!,
    );
    res.status(200).json({ data: selection, error: null });
  } catch (err) {
    next(err);
  }
}
