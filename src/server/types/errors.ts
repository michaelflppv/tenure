/**
 * @fileoverview Application-level error type used throughout the Backend.
 */

/**
 * Union of every machine-readable error code the API may return.
 *
 * Every {@link AppError} constructor call in the codebase must use one of
 * these values. Adding a new error condition requires adding its code here
 * first so that TypeScript enforces coverage at compile time.
 */
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'TOKEN_EXPIRED'
  | 'TOKEN_INVALID'
  | 'UNAUTHORIZED'
  | 'FORBIDDEN'
  | 'NOT_FOUND'
  | 'USER_NOT_FOUND'
  | 'PROFILE_NOT_FOUND'
  | 'POSTING_NOT_FOUND'
  | 'APPLICATION_NOT_FOUND'
  | 'APPOINTMENT_NOT_FOUND'
  | 'OFFER_NOT_FOUND'
  | 'DOCUMENT_NOT_FOUND'
  | 'SUBSCRIPTION_NOT_FOUND'
  | 'PAYMENT_ERROR'
  | 'CHECKOUT_SESSION_INVALID'
  | 'ALREADY_SUBSCRIBED'
  | 'PROMOTION_ALREADY_ACTIVE'
  | 'NEWS_NOT_FOUND'
  | 'EMAIL_ALREADY_EXISTS'
  | 'AMBIGUOUS_COMPANY_NAME'
  | 'INSUFFICIENT_DATA'
  | 'RATE_LIMITED'
  | 'EXTERNAL_API_ERROR'
  | 'PARSE_ERROR'
  | 'RESET_TOKEN_INVALID'
  | 'PLAN_UPGRADE_REQUIRED'
  | 'COMPARISON_LIMIT_REACHED'
  | 'INTERNAL_ERROR';

/**
 * Structured error that carries an HTTP status code and a machine-readable
 * error code alongside a human-readable message.
 *
 * Throw an instance of this class (rather than a plain {@link Error}) whenever
 * a failure is anticipated and must produce a specific HTTP response status and
 * a stable error code that clients can branch on.
 */
export class AppError extends Error {
  /**
   * @param code        {@link ErrorCode} identifier included in the API error
   *                    envelope.
   * @param message     Human-readable description safe to return to the client.
   *                    Must not contain internal implementation details or stack
   *                    information.
   * @param statusCode  HTTP status code to be set when this error reaches the
   *                    {@link errorHandler} middleware.
   */
  constructor(
    public readonly code: ErrorCode,
    public override readonly message: string,
    public readonly statusCode: number,
  ) {
    super(message);
    this.name = 'AppError';
  }
}
