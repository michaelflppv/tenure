/**
 * @fileoverview Express Router definition for the `/api/v1/auth` endpoint group.
 *
 * Declares register, login, refresh, and me authentication endpoints wiring
 * each to its validation middleware, authentication guard, and controller.
 */

import { Router } from 'express';
import {
  registerController,
  loginController,
  refreshController,
  meController,
  forgotPasswordController,
  resetPasswordController,
  completePlanChoiceController,
} from '../controllers/auth.controller.js';
import {
  validate,
  checkAuthentication,
  registerSchema,
  loginSchema,
  refreshSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
} from '../middlewares.js';

export const authRouter = Router();

/** POST /api/v1/auth/register — public, creates User + profile */
authRouter.post('/register', validate(registerSchema), registerController);

/** POST /api/v1/auth/login — public, returns access + refresh tokens */
authRouter.post('/login', validate(loginSchema), loginController);

/** POST /api/v1/auth/refresh — public, exchanges refresh token for new access token */
authRouter.post('/refresh', validate(refreshSchema), refreshController);

/** GET /api/v1/auth/me — protected, returns the current user's public profile */
authRouter.get('/me', checkAuthentication, meController);

/** POST /api/v1/auth/forgot-password — public, sends reset link */
authRouter.post('/forgot-password', validate(forgotPasswordSchema), forgotPasswordController);

/** POST /api/v1/auth/reset-password — public, consumes token and updates password */
authRouter.post('/reset-password', validate(resetPasswordSchema), resetPasswordController);

/** POST /api/v1/auth/plan-choice/complete — protected, completes the mandatory plan-choice step */
authRouter.post('/plan-choice/complete', checkAuthentication, completePlanChoiceController);
