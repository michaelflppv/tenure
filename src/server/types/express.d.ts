/**
 * @fileoverview Express Request type augmentation.
 *
 * Extends the `express-serve-static-core` Request interface with the
 * authentication fields injected by {@link checkAuthentication} middleware.
 * Without this declaration TypeScript would reject all access to
 * `req.userId` and `req.userRole` in controllers and downstream middleware.
 */

export {};

declare module 'express-serve-static-core' {
  interface Request {
    /** MongoDB ObjectId string of the authenticated user. Set by {@link checkAuthentication}. */
    userId?: string;
    /** Role of the authenticated user. Set by {@link checkAuthentication}. */
    userRole?: import('./enums.js').UserRole;
    /** Caller's subscription document, or `null` if none exists yet. Set by {@link attachSubscription}. */
    subscription?: import('../models/subscription.model.js').ISubscription | null;
  }
}
