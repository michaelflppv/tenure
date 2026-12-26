/**
 * @fileoverview Business logic for user authentication.
 *
 * Implements account registration, credential-based login, and access token
 * renewal via a refresh token for JWT authentication.
 */

import * as React from 'react';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import crypto from 'node:crypto';
import { User, PasswordResetToken, type ICompanyProfile, type IUser } from '../models/index.js';
import { ApplicantProfile } from '../models/index.js';
import { CompanyProfile } from '../models/index.js';
import { UserRole } from '../types/enums.js';
import { AppError } from '../types/errors.js';
import { config } from '../config.js';
import { sendPasswordResetEmail } from '../adapters/email.adapter.js';
import { ResetPasswordEmail } from '../emails/ResetPasswordEmail.js';
import { toProfileDocumentMeta } from './applicantProfile.service.js';

const BCRYPT_ROUNDS = 12;
const ACCESS_TOKEN_TTL = '15m';
const REFRESH_TOKEN_TTL = '7d';

/** Input shape for {@link register}. Exported for use in the controller layer. */
export interface RegisterInput {
  email: string;
  password: string;
  userRole: UserRole;
  firstName?: string;
  lastName?: string;
  companyName?: string;
  industry?: string;
}

/** Input shape for {@link login}. Exported for use in the controller layer. */
export interface LoginInput {
  email: string;
  password: string;
}

/**
 * Signs a new access token and a new refresh token for the given user identity.
 *
 * @param userId    MongoDB ObjectId string of the user.
 * @param userRole  Role of the user.
 * @returns Object containing the signed `accessToken` and `refreshToken`.
 */
function issueTokens(
  userId: string,
  userRole: UserRole,
): { accessToken: string; refreshToken: string } {
  const payload = { userId, userRole };
  const accessToken = jwt.sign(payload, config.jwtSecret, { expiresIn: ACCESS_TOKEN_TTL });
  const refreshToken = jwt.sign(payload, config.jwtRefreshSecret, { expiresIn: REFRESH_TOKEN_TTL });
  return { accessToken, refreshToken };
}

/**
 * Creates a new user account and the corresponding role-specific profile
 * document in a single logical operation.
 *
 * The plaintext password is hashed with bcrypt before persistence. An
 * {@link ApplicantProfile} is created for {@link UserRole.Applicant}
 * registrations; a {@link CompanyProfile} is created for
 * {@link UserRole.Company} registrations.
 *
 * @param input - Registration details. Role-specific fields default to empty
 *                strings when absent.
 * @returns The newly persisted {@link IUser} document, its associated profile
 *          document, and a signed access/refresh token pair.
 * @throws {AppError} `EMAIL_ALREADY_EXISTS` (HTTP 409) if a user with the
 *         supplied email address is already registered.
 */
export async function register(input: RegisterInput): Promise<{
  user: { id: string; email: string; userRole: UserRole };
  profile: unknown;
  accessToken: string;
  refreshToken: string;
}> {
  const hashedPassword = await bcrypt.hash(input.password, BCRYPT_ROUNDS);

  let user: IUser;
  try {
    user = await User.create({ email: input.email, hashedPassword, userRole: input.userRole });
  } catch (err: unknown) {
    if ((err as { code?: number }).code === 11000) {
      throw new AppError('EMAIL_ALREADY_EXISTS', 'An account with this email already exists', 409);
    }
    throw err;
  }

  let profile: unknown;
  if (input.userRole === UserRole.Applicant) {
    profile = await ApplicantProfile.create({
      userId: user._id,
      firstName: input.firstName ?? '',
      lastName: input.lastName ?? '',
    });
  } else {
    profile = await CompanyProfile.create({
      userId: user._id,
      companyName: input.companyName ?? '',
      ...(input.industry !== undefined ? { industry: input.industry } : {}),
    });
  }

  const { accessToken, refreshToken } = issueTokens(user._id.toString(), user.userRole);

  return {
    user: { id: user._id.toString(), email: user.email, userRole: user.userRole },
    profile,
    accessToken,
    refreshToken,
  };
}

/**
 * Authenticates a user by verifying their email and password against stored
 * credentials, then issues a token pair on success.
 *
 * Both the "email not found" and "password mismatch" cases produce the same
 * `INVALID_CREDENTIALS` error to prevent user enumeration.
 *
 * @param input - Login credentials.
 * @returns Signed access token (15 min TTL) and refresh token (7 day TTL).
 * @throws {AppError} `INVALID_CREDENTIALS` (HTTP 401) when the email is
 *         not registered or the password does not match the stored hash.
 */
export async function login(
  input: LoginInput,
): Promise<{ accessToken: string; refreshToken: string }> {
  const user = await User.findOne({ email: input.email.toLowerCase() }).exec();
  if (!user) throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);

  const match = await bcrypt.compare(input.password, user.hashedPassword);
  if (!match) throw new AppError('INVALID_CREDENTIALS', 'Invalid email or password', 401);

  return issueTokens(user._id.toString(), user.userRole);
}

/**
 * Verifies a refresh token and issues a new short-lived access token.
 *
 * A new refresh token is intentionally not issued; clients must re-authenticate
 * once the refresh token expires.
 *
 * @param refreshToken - The refresh token string received from a prior login
 *                       or registration response.
 * @returns A newly signed access token.
 * @throws {AppError} `TOKEN_INVALID` (HTTP 401) if the token is
 *         malformed, has expired, or was signed with an incorrect secret.
 */
export async function refreshAccessToken(refreshToken: string): Promise<{ accessToken: string }> {
  try {
    const payload = jwt.verify(refreshToken, config.jwtRefreshSecret) as {
      userId: string;
      userRole: UserRole;
    };
    const accessToken = jwt.sign(
      { userId: payload.userId, userRole: payload.userRole },
      config.jwtSecret,
      { expiresIn: ACCESS_TOKEN_TTL },
    );
    return { accessToken };
  } catch {
    throw new AppError('TOKEN_INVALID', 'Refresh token is invalid or expired', 401);
  }
}

/**
 * Public-safe representation of a user returned to API clients.
 */
export interface PublicUser {
  userId: string;
  email: string;
  userRole: UserRole;
  phoneNumber?: string;
  createdAt?: Date;
  profile?: unknown | null;
}

/**
 * Loads a user and its role-specific profile, stripping sensitive fields.
 *
 * @param userId - Authenticated User ObjectId string from the verified JWT.
 * @returns Public user data with the profile matching the persisted role.
 */
export async function getPublicUser(userId: string): Promise<PublicUser | null> {
  const user = await User.findById(userId).lean().exec();
  if (!user) return null;

  let profile = null;
  const role = user.userRole;
  if (role === UserRole.Applicant) {
    const raw = await ApplicantProfile.findOne({ userId: user._id }).lean().exec();
    if (raw) profile = { ...raw, documents: (raw.documents ?? []).map(toProfileDocumentMeta) };
  } else if (role === UserRole.Company) {
    profile = await CompanyProfile.findOne({ userId: user._id }).lean().exec();
  }

  return {
    userId: String(user._id),
    email: user.email,
    userRole: role,
    ...(user.phoneNumber !== undefined ? { phoneNumber: user.phoneNumber } : {}),
    createdAt: user.createdAt,
    profile,
  };
}

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

/**
 * Generates a password reset token, persists a hash of it, and sends a reset
 * link to the user's email address.
 *
 * If no user is found for the given email the function returns silently to
 * prevent user enumeration.
 */
export async function requestPasswordReset(email: string): Promise<void> {
  const user = await User.findOne({ email: email.toLowerCase() }).exec();
  if (!user) return;

  const rawToken = crypto.randomBytes(32).toString('hex');
  const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

  await PasswordResetToken.create({
    userId: user._id,
    tokenHash,
    expiresAt: new Date(Date.now() + RESET_TOKEN_TTL_MS),
  });

  const resetLink = `${config.appUrl}/reset-password?token=${rawToken}`;
  
  await sendPasswordResetEmail(
    user.email,
    'Reset your Tenure password',
    React.createElement(ResetPasswordEmail, { resetLink }),
  );
}

/**
 * Verifies a password reset token and updates the user's password.
 *
 * @param token     The raw (unhashed) reset token from the reset link.
 * @param newPassword  The new plaintext password to set.
 * @throws {AppError} `RESET_TOKEN_INVALID` (400) if the token is missing,
 *         expired, or already used.
 */
export async function resetPassword(token: string, newPassword: string): Promise<void> {
  const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

  const tokenDoc = await PasswordResetToken.findOne({
    tokenHash,
    usedAt: null,
    expiresAt: { $gt: new Date() },
  }).exec();

  if (!tokenDoc) {
    throw new AppError(
      'RESET_TOKEN_INVALID',
      'This reset link is invalid or has expired.',
      400,
    );
  }

  const hashedPassword = await bcrypt.hash(newPassword, BCRYPT_ROUNDS);

  await User.findByIdAndUpdate(tokenDoc.userId, { hashedPassword }).exec();
  await PasswordResetToken.findByIdAndUpdate(tokenDoc._id, { usedAt: new Date() }).exec();
}

/**
 * Updates the company profile document associated with the given user.
 *
 * Only the fields present in `data` are modified; all other fields are left
 * unchanged. Returns the updated document after the write, or `null` if no
 * matching profile is found.
 *
 * @param userId  MongoDB ObjectId string of the authenticated company user.
 * @param data    Partial set of {@link ICompanyProfile} fields to update.
 * @returns The updated {@link ICompanyProfile} document, or `null` if not found.
 */
export async function updateCompanyProfile(
  userId: string,
  data: Partial<ICompanyProfile>,
): Promise<ICompanyProfile | null> {
  return CompanyProfile.findOneAndUpdate({ userId }, { $set: data }, { returnDocument: 'after' }).lean().exec();
}
