/**
 * @fileoverview Mongoose schema and model for the User authentication document.
 *
 * Stores the minimum set of fields required for authentication — email,
 * hashed password, and role. Profile-specific data is held in separate
 * {@link ApplicantProfile} and {@link CompanyProfile} documents referenced
 * by this document's `_id`.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { UserRole } from '../types/enums.js';

/**
 * TypeScript interface for a persisted User document.
 *
 * Extends Mongoose's `Document` to include `_id`, `__v`, and the Mongoose
 * document lifecycle methods alongside the application-specific fields.
 */
export interface IUser extends Document {
  /** Lowercase, trimmed email address. Unique across all users. */
  email: string;
  /** bcrypt hash of the user's password. The plaintext password is never stored. */
  hashedPassword: string;
  /** Role that governs which features and API routes the user may access. */
  userRole: UserRole;
  /** Optional phone number. Not required at registration. */
  phoneNumber?: string;
  /** Stripe Customer ID. Created lazily on first checkout attempt. Optional. */
  stripeCustomerId?: string;
  /** Timestamp of document creation, set automatically by Mongoose. */
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    email: { type: String, required: true, lowercase: true, trim: true },
    hashedPassword: { type: String, required: true },
    userRole: { type: String, enum: Object.values(UserRole), required: true },
    phoneNumber: { type: String },
    stripeCustomerId: { type: String },
  },
  { timestamps: { createdAt: true, updatedAt: false }, versionKey: false },
);

UserSchema.index({ email: 1 }, { unique: true });
UserSchema.index({ stripeCustomerId: 1 }, { unique: true, sparse: true });

export const User = mongoose.model<IUser>('User', UserSchema);
