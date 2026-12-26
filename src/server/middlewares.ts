/**
 * @fileoverview Express middleware: authentication, authorization, body/query validation,
 * error handling, and file upload.
 */

import { type Request, type Response, type NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import multer from 'multer';
import { z, type ZodType } from 'zod';
import { config } from './config.js';
import { AppError } from './types/errors.js';
import { PromotionDuration, PurchaseType, UserRole } from './types/enums.js';
import { getSubscription, isPremiumActive } from './services/subscription.service.js';
export * from './validation/schemas.js';

/** Shape of the JWT claims being encoded into every access token for jwt.verify. */
interface TokenPayload {
  userId: string;
  userRole: UserRole;
  iat: number;
  exp: number;
}

/**
 * Verifies 'Authorization: Bearer <token>', attaches 'req.userId' or 'req.userRole',
 * or forwards an UNAUTHORIZED AppError (401) if the header is missing or the token is invalid.
 *
 * @param req   Incoming request; 'userId' and 'userRole' are attached on success.
 * @param _res  Express response (unused).
 * @param next  Forwards control or an AppError to the next middleware.
 */
export function checkAuthentication(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next(new AppError('UNAUTHORIZED', 'Missing or malformed Authorization header', 401));
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    req.userId = payload.userId;
    req.userRole = payload.userRole;
    next();
  } catch {
    next(new AppError('UNAUTHORIZED', 'Invalid or expired token', 401));
  }
}

/**
 * Optional {@link checkAuthentication}. Sets 'req.userId' / 'req.userRole' when a valid token is
 * present, unauthenticated requests proceed silently.
 *
 * @param req   Incoming request; 'userId' and 'userRole' are attached when a valid token is found.
 * @param _res  Express response (unused).
 * @param next  Forwards control to the next middleware.
 */
export function optionalAuthentication(req: Request, _res: Response, next: NextFunction): void {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    next();
    return;
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, config.jwtSecret) as TokenPayload;
    req.userId = payload.userId;
    req.userRole = payload.userRole;
  } catch {
    /* ignore invalid tokens on optional auth */
  }
  next();
}

/**
 * Returns Express middleware that permits access only to users whose role
 * matches one of the specified `roles` arguments. Must be placed after
 * {@link checkAuthentication} in the middleware chain.
 *
 * @param roles - The {@link UserRole}s permitted to access the protected route.
 */
export function requireRole(...roles: UserRole[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.userRole || !roles.includes(req.userRole)) {
      next(new AppError('FORBIDDEN', `This action requires one of the following roles: ${roles.join(', ')}`, 403));
      return;
    }
    next();
  };
}

/**
 * Returns Express middleware that permits access only to users whose
 * subscription is Premium-active. Must be placed after {@link checkAuthentication}
 * (and typically after {@link requireRole}) in the middleware chain.
 */
export function requirePremium() {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      const sub =
        req.subscription !== undefined
          ? req.subscription
          : await getSubscription(req.userId!, req.userRole!);
      if (!isPremiumActive(sub)) {
        next(
          new AppError('PLAN_UPGRADE_REQUIRED', 'Upgrade to Premium to access this feature', 403),
        );
        return;
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Returns Express middleware that authorizes the company news / AI-summary
 * endpoints for either an Applicant (who may inspect any company) or the Company
 * that owns `:companyId` (viewing its own intelligence on the Overview tab).
 * {@link checkAuthentication}.
 */
export function requireCompanyOwnership() {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.userId === req.params.companyId) {
      next();
      return;
    }
    next(new AppError('FORBIDDEN', 'You can only access your own analytics', 403));
  };
}

export function allowApplicantOrOwningCompany() {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (req.userRole === UserRole.Applicant) {
      next();
      return;
    }
    if (req.userRole === UserRole.Company && req.userId === req.params.companyId) {
      next();
      return;
    }
    next(
      new AppError(
        'FORBIDDEN',
        'This action requires an Applicant account or the owning company',
        403,
      ),
    );
  };
}

/**
 * Returns Express middleware that enforces the Premium requirement for Applicants
 * but exempts the Company that owns `:companyId`, which always has full access to
 * its own AI summary. Must be placed after {@link allowApplicantOrOwningCompany}.
 */
export function requirePremiumUnlessOwningCompany() {
  const premium = requirePremium();
  return (req: Request, res: Response, next: NextFunction): void => {
    if (req.userRole === UserRole.Company) {
      next();
      return;
    }
    void premium(req, res, next);
  };
}

/**
 * Returns Express middleware that attaches the caller's subscription document
 * to `req.subscription`, so the controller/service layer can branch on plan
 * tier. Must be placed after {@link checkAuthentication} and after
 * {@link requireRole}) in the middleware chain.
 */
export function attachSubscription() {
  return async (req: Request, _res: Response, next: NextFunction): Promise<void> => {
    try {
      req.subscription = await getSubscription(req.userId!, req.userRole!);
      next();
    } catch (err) {
      next(err);
    }
  };
}

/**
 * Converts a Zod parse failure into a VALIDATION_ERROR AppError and forwards it to 'next'.
 *
 * @param error  The ZodError produced by a failed 'safeParse' call.
 * @param next   Express next function; receives the constructed AppError.
 */
function formatZodError(error: z.ZodError, next: NextFunction): void {
  const message = error.issues.map((e) => `${e.path.join('.')}: ${e.message}`).join('; ');
  next(new AppError('VALIDATION_ERROR', message, 400));
}

/**
 * Validates 'req.body' against 'schema'. Replaces it with the coerced data on success.
 *
 * @param schema  A Zod schema describing the expected request body shape.
 */
export function validate(schema: ZodType) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      formatZodError(result.error, next);
      return;
    }
    req.body = result.data;
    next();
  };
}

/**
 * Validation for query strings. Stores coerced data on 'res.locals.validatedQuery'
 *
 * @param schema  A Zod schema describing the expected query-string shape.
 */
export function validateQuery(schema: ZodType) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req.query);
    if (!result.success) {
      formatZodError(result.error, next);
      return;
    }
    // Store coerced result on res.locals — req.query is a read-only getter in Express 5.
    res.locals.validatedQuery = result.data;
    next();
  };
}

/**
 * Error handler. Maps AppError, Mongoose ValidationError, and CastError to structured
 * '{ data, error }' responses. Falls back to HTTP 500.
 *
 * @param err   The error value forwarded via 'next(err)'.
 * @param _req  Incoming request (unused; required by Express's 4-argument signature).
 * @param res   Outgoing response used to send the formatted error payload.
 * @param _next Next function (unused; required by Express's 4-argument error-handler signature).
 */
export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
): void {
  if (err instanceof AppError) {
    res
      .status(err.statusCode)
      .json({ data: null, error: { code: err.code, message: err.message } });
    return;
  }

  if (err instanceof mongoose.Error.ValidationError) {
    const message = Object.values(err.errors)
      .map((e) => e.message)
      .join('; ');
    res.status(422).json({ data: null, error: { code: 'VALIDATION_ERROR', message } });
    return;
  }

  if (err instanceof mongoose.Error.CastError) {
    res.status(400).json({
      data: null,
      error: { code: 'CAST_ERROR', message: `Invalid value for field '${err.path}'` },
    });
    return;
  }
  res.status(500).json({
    data: null,
    error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' },
  });
}

/** Memory storage keeps uploaded files in RAM so they can be written directly
 * to the MongoDB Buffer field without a temporary file on disk (10 MB limit). */
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
});

/**
 * Single-file upload middleware that converts MulterErrors to AppError.
 * @param fieldName  Multipart field name that holds the file.
 */
export function multerSingle(fieldName: string) {
  return (req: Request, res: Response, next: NextFunction) => {
    upload.single(fieldName)(req, res, (err) => {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return next(new AppError('VALIDATION_ERROR', 'File must not exceed 10 MB', 400));
        }
        return next(new AppError('VALIDATION_ERROR', err.message, 400));
      }
      if (err) return next(err);
      next();
    });
  };
}

/** Schema for `POST /api/v1/checkout/create-session`. */
export const createCheckoutSessionSchema = z
  .object({
    purchaseType: z.enum(PurchaseType),
    jobPostingId: z.string().optional(),
    promotionDuration: z.enum(PromotionDuration).optional(),
  })
  .refine(
    (data) => {
      if (data.purchaseType === PurchaseType.JobPromotion) {
        return !!data.jobPostingId && !!data.promotionDuration;
      }
      return true;
    },
    {
      message: 'jobPostingId and promotionDuration are required for job promotions',
      path: ['jobPostingId'],
    },
  );
