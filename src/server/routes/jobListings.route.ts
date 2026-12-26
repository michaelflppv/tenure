/**
 * @fileoverview Express Router definition for the `/api/v1/postings` endpoint group.
 */

import { Router } from 'express';
import { validateQuery } from '../middlewares.js';
import { listPostingsSchema } from '../validation/jobListings.validation.js';
import { listPostingsController } from '../controllers/jobListings.controller.js';

const postingsRouter = Router();

/** GET /api/v1/postings — public, returns Active postings with optional filter params */
postingsRouter.get('/', validateQuery(listPostingsSchema), listPostingsController);

export default postingsRouter;
