/**
 * @fileoverview Mongoose schema and model for the StageTransitionLog document.
 *
 * Records every company-driven recruitment stage change on an {@link Application},
 * providing the history required for analytics. Only transitions on the {@link CompanyStage}
 * field are logged. This collection is append-only.
 */

import mongoose, { type Document, Schema } from 'mongoose';
import { CompanyStage } from '../types/enums.js';

/**
 * TypeScript interface for a persisted StageTransitionLog document.
 */
export interface IStageTransitionLog extends Document {
  /** Reference to the {@link Application} whose company stage changed. */
  applicationId: mongoose.Types.ObjectId;
  /** Reference to the {@link User} (company) who triggered the stage transition. */
  userId: mongoose.Types.ObjectId;
  /** The company stage the application was in before this transition. */
  fromStage: CompanyStage;
  /** The company stage the application moved into as a result of this transition. */
  toStage: CompanyStage;
  /** Timestamp of when the transition occurred. */
  transitionedAt: Date;
}

const StageTransitionLogSchema = new Schema<IStageTransitionLog>(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    fromStage: {
      type: String,
      enum: Object.values(CompanyStage),
      required: true,
    },
    toStage: {
      type: String,
      enum: Object.values(CompanyStage),
      required: true,
    },
    transitionedAt: { type: Date, default: Date.now },
  },
  { versionKey: false },
);

// Fetch the transition history for a single application, newest entry first.
StageTransitionLogSchema.index({ applicationId: 1, transitionedAt: -1 });

export const StageTransitionLog = mongoose.model<IStageTransitionLog>(
  'StageTransitionLog',
  StageTransitionLogSchema,
);
