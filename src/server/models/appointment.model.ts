/**
 * @fileoverview Mongoose schema and model for the Appointment document.
 *
 * Stores interview slots and scheduled calls that belong to a specific {@link Application}.
 */

import mongoose, { type Document, Schema } from 'mongoose';

/**
 * TypeScript interface for a persisted Appointment document.
 */
export interface IAppointment extends Document {
  /** Reference to the {@link Application} this appointment belongs to. */
  applicationId: mongoose.Types.ObjectId;
  /** Short descriptive title for the appointment (e.g. 'Technical Interview Round 1'). */
  title: string;
  /** Date and time the appointment begins. */
  startDateTime: Date;
  /** Date and time the appointment ends. Optional. */
  endDateTime?: Date;
  /** Video or phone call URL for remote appointments. Optional. */
  callLink?: string;
  /** Physical location for in-person appointments. Optional. */
  location?: string;
  /** When the company dispatched this appointment to the applicant. Null until sent. */
  sentAt?: Date;
}

const AppointmentSchema = new Schema<IAppointment>(
  {
    applicationId: { type: Schema.Types.ObjectId, ref: 'Application', required: true },
    title: { type: String, required: true, trim: true },
    startDateTime: { type: Date, required: true },
    endDateTime: { type: Date },
    callLink: { type: String },
    location: { type: String },
    sentAt: { type: Date },
  },
  { versionKey: false },
);

AppointmentSchema.index({ applicationId: 1 });

export const Appointment = mongoose.model<IAppointment>('Appointment', AppointmentSchema);
