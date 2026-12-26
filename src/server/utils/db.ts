/**
 * @fileoverview Shared MongoDB / Mongoose utility helpers.
 */

import { Types } from 'mongoose';
import { AppError } from '../types/errors.js';

/**
 * Validates that a string is a MongoDB ObjectId and returns the parsed value.
 *
 * @param value - Raw string value from a route param or request body.
 * @param field - Field name included in the VALIDATION_ERROR message.
 * @throws {AppError} `VALIDATION_ERROR` (400) when the value is not a valid ObjectId.
 */
export function parseObjectId(value: string, field: string): Types.ObjectId {
  if (!Types.ObjectId.isValid(value)) {
    throw new AppError('VALIDATION_ERROR', `${field} must be a valid ObjectId`, 400);
  }
  return new Types.ObjectId(value);
}

/**
 * Validates that an Express route parameter is a MongoDB ObjectId string
 * and returns the string as-is.
 *
 * @param value - Raw value from `req.params`.
 * @param field - Parameter name included in the VALIDATION_ERROR message.
 * @throws {AppError} `VALIDATION_ERROR` (400) when the value is not a valid ObjectId.
 */
export function requireObjectIdParam(value: string | string[] | undefined, field: string): string {
  if (typeof value !== 'string' || !Types.ObjectId.isValid(value)) {
    throw new AppError('VALIDATION_ERROR', `${field} must be a valid ObjectId`, 400);
  }
  return value;
}
