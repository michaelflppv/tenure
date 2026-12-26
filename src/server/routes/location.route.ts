/**
 * @fileoverview Express Router for location autocomplete endpoints. Mounted
 * under `/api/v1/locations`.
 */

import { Router } from 'express';
import { autocompleteLocationsController } from '../controllers/location.controller.js';
import { validateQuery } from '../middlewares.js';
import { locationAutocompleteQuerySchema } from '../validation/location.validation.js';

export const locationRouter = Router();

/** GET /autocomplete — returns location suggestions matching a partial query string. */
locationRouter.get(
  '/autocomplete',
  validateQuery(locationAutocompleteQuerySchema),
  autocompleteLocationsController,
);
