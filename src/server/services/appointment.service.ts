/**
 * @fileoverview Business logic for company-owned Appointment documents.
 */

import { Types } from 'mongoose';
import { Appointment } from '../models/index.js';
import { AppError } from '../types/errors.js';
import { parseObjectId } from '../utils/db.js';
import { assertCompanyOwnsApplication } from '../utils/application.js';
import type { AppointmentItem } from './application.service.js';
import type { UpsertAppointmentBody } from '../validation/appointment.validation.js';

/** Serializes an Appointment document into the API response shape. */
export function toItem(a: {
  _id: Types.ObjectId;
  title: string;
  startDateTime: Date;
  endDateTime?: Date;
  callLink?: string;
  location?: string;
  sentAt?: Date;
}): AppointmentItem {
  return {
    id: a._id.toString(),
    title: a.title,
    startDateTime: a.startDateTime,
    endDateTime: a.endDateTime,
    callLink: a.callLink,
    location: a.location,
    sentAt: a.sentAt,
  };
}

/**
 * Returns all appointments for a given application, ordered oldest-first.
 *
 * @param applicationId - Application ObjectId string.
 * @param companyUserId - Authenticated company user's ObjectId string.
 * @returns Array of AppointmentItems (empty array when no appointments exist).
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) or `FORBIDDEN` (403).
 */
export async function getCompanyAppointment(
  applicationId: string,
  companyUserId: string,
): Promise<AppointmentItem[]> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const companyOid = parseObjectId(companyUserId, 'companyUserId');

  await assertCompanyOwnsApplication(appOid, companyOid);

  const docs = await Appointment.find({ applicationId: appOid }).sort({ _id: 1 }).lean().exec();
  return docs.map(toItem);
}

/**
 * Creates or updates the appointment for a given application.
 *
 * @param applicationId - Application ObjectId string.
 * @param companyUserId - Authenticated company user's ObjectId string.
 * @param body          - Validated appointment fields from the request body.
 * @returns The updated or newly created AppointmentItem.
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) or `FORBIDDEN` (403).
 */
export async function upsertAppointment(
  applicationId: string,
  companyUserId: string,
  body: UpsertAppointmentBody,
): Promise<AppointmentItem> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const companyOid = parseObjectId(companyUserId, 'companyUserId');

  await assertCompanyOwnsApplication(appOid, companyOid);

  const doc = await Appointment.findOneAndUpdate(
    { applicationId: appOid, sentAt: null },
    {
      $set: {
        title: body.title,
        startDateTime: new Date(body.startDateTime),
        endDateTime: body.endDateTime ? new Date(body.endDateTime) : undefined,
        callLink: body.callLink || undefined,
        location: body.location || undefined,
      },
      $setOnInsert: { applicationId: appOid },
    },
    { upsert: true, returnDocument: 'after' },
  )
    .lean()
    .exec();

  return toItem(doc!);
}

/**
 * Marks the appointment as sent, making it visible to the applicant.
 *
 * @param applicationId - Application ObjectId string.
 * @param companyUserId - Authenticated company user's ObjectId string.
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) or `FORBIDDEN` (403).
 * @throws {AppError} `APPOINTMENT_NOT_FOUND` (404) when no unsent appointment draft exists.
 */
export async function sendAppointment(applicationId: string, companyUserId: string): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const companyOid = parseObjectId(companyUserId, 'companyUserId');

  await assertCompanyOwnsApplication(appOid, companyOid);

  const doc = await Appointment.findOne({ applicationId: appOid, sentAt: null }).exec();
  if (!doc) {
    throw new AppError(
      'APPOINTMENT_NOT_FOUND',
      'No unsent appointment draft found for this application',
      404,
    );
  }

  doc.sentAt = new Date();
  await doc.save();
}
