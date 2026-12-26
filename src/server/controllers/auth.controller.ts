/**
 * @fileoverview HTTP request handlers for the authentication endpoint group.
 */

import { type Request, type Response, type NextFunction } from 'express';
import * as authService from '../services/auth.service.js';
import {
  type RegisterInput,
  type LoginInput,
  getPublicUser,
  updateCompanyProfile,
} from '../services/auth.service.js';
import { getOrCreateSubscription } from '../services/subscription.service.js';
import { AppError } from '../types/errors.js';

/**
 * Handles `POST /api/v1/auth/register`.
 *
 * Creates a new user account and the matching role-specific profile, then
 * returns the new user's public fields.
 *
 * @param req   Request whose body has been validated against `registerSchema`.
 * @param res   Sends HTTP 201 with `{ data: { id, email, userRole, profile, accessToken, refreshToken }, error: null }`.
 * @param next  Receives `AppError(409)` on duplicate email or any unexpected error.
 */
export async function registerController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password, userRole, firstName, lastName, companyName, industry } =
      req.body as RegisterInput;
    const { user, profile, accessToken, refreshToken } = await authService.register({
      email,
      password,
      userRole,
      ...(firstName !== undefined ? { firstName } : {}),
      ...(lastName !== undefined ? { lastName } : {}),
      ...(companyName !== undefined ? { companyName } : {}),
      ...(industry !== undefined ? { industry } : {}),
    });
    res.status(201).json({
      data: {
        id: user.id,
        email: user.email,
        userRole: user.userRole,
        profile,
        accessToken,
        refreshToken,
      },
      error: null,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/auth/login`.
 *
 * Verifies the supplied credentials and returns a short-lived access token
 * and a long-lived refresh token on success.
 *
 * @param req   Request whose body has been validated against `loginSchema`.
 * @param res   Sends HTTP 200 with `{ data: { accessToken, refreshToken }, error: null }`.
 * @param next  Receives `AppError(401)` on invalid credentials.
 */
export async function loginController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email, password } = req.body as LoginInput;
    const tokens = await authService.login({ email, password });
    res.status(200).json({ data: tokens, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/auth/refresh`.
 *
 * Exchanges a valid refresh token for a new access token without rotating
 * the refresh token.
 *
 * @param req   Request whose body has been validated against `refreshSchema`.
 * @param res   Sends HTTP 200 with `{ data: { accessToken }, error: null }`.
 * @param next  Receives `AppError(401)` on an invalid or expired refresh token.
 */
export async function refreshController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { refreshToken } = req.body as { refreshToken: string };
    const { accessToken } = await authService.refreshAccessToken(refreshToken);
    res.status(200).json({ data: { accessToken }, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `GET /api/v1/auth/me`.
 *
 * Returns the authenticated user's public profile. Protected by
 * {@link checkAuthentication} middleware, which guarantees that `req.userId`
 * and `req.userRole` are populated before this handler executes.
 *
 * @param req   Request enriched by {@link checkAuthentication}.
 * @param res   Sends HTTP 200 with `{ data: PublicUser, error: null }` where
 *              `PublicUser` is `{ userId, email, userRole, phoneNumber?, createdAt, profile }`.
 * @param next  Receives `AppError(401)` when `userId` or `userRole` are absent (defensive guard),
 *              `AppError(404)` when the token references a user that no longer exists,
 *              or any unexpected service error.
 */
export async function meController(req: Request, res: Response, next: NextFunction): Promise<void> {
  if (!req.userId || !req.userRole) {
    next(new AppError('UNAUTHORIZED', 'Missing or malformed Authorization header', 401));
    return;
  }
  try {
    const responseUser = await getPublicUser(req.userId);
    if (!responseUser) {
      next(new AppError('USER_NOT_FOUND', 'Authenticated user no longer exists', 404));
      return;
    }
    res.status(200).json({ data: responseUser, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `PATCH /api/v1/companies/profile`.
 *
 * Updates the authenticated company's profile with the supplied fields.
 * Protected by {@link checkAuthentication} and {@link requireRole}, which
 * guarantee that `req.userId` is populated and belongs to a Company account.
 *
 * @param req   Request enriched by {@link checkAuthentication}; body contains
 *              partial {@link ICompanyProfile} fields to update.
 * @param res   Sends HTTP 200 with `{ data: updatedProfile, error: null }`.
 * @param next  Receives any unexpected errors.
 */
/**
 * Handles `POST /api/v1/auth/forgot-password`.
 *
 * Accepts an email address, generates a reset token, and sends a reset link.
 * Always returns the same response regardless of whether the email exists
 * to prevent user enumeration.
 */
export async function forgotPasswordController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { email } = req.body as { email: string };
    await authService.requestPasswordReset(email);
    res.status(200).json({
      data: { message: 'If an account with that email exists, a reset link has been sent.' },
      error: null,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/auth/reset-password`.
 *
 * Verifies the reset token and updates the user's password.
 */
export async function resetPasswordController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const { token, password } = req.body as { token: string; password: string };
    await authService.resetPassword(token, password);
    res.status(200).json({
      data: { message: 'Password has been reset successfully.' },
      error: null,
    });
  } catch (err) {
    next(err);
  }
}

export async function updateCompanyProfileController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const updated = await updateCompanyProfile(req.userId!, req.body);
    res.status(200).json({ data: updated, error: null });
  } catch (err) {
    next(err);
  }
}

/**
 * Handles `POST /api/v1/auth/plan-choice/complete`.
 *
 * Completes the mandatory post-registration plan-choice step for the Free
 * path by creating the user's Free Subscription document (see
 * {@link getOrCreateSubscription}).
 *
 * @param req   Request enriched by {@link checkAuthentication}.
 * @param res   Sends HTTP 200 with `{ data: Subscription, error: null }`.
 * @param next  Receives any unexpected error.
 */
export async function completePlanChoiceController(
  req: Request,
  res: Response,
  next: NextFunction,
): Promise<void> {
  try {
    const subscription = await getOrCreateSubscription(req.userId!, req.userRole!);
    res.status(200).json({ data: subscription, error: null });
  } catch (err) {
    next(err);
  }
}
