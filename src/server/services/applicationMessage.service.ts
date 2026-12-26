/**
 * @fileoverview Business logic for sending email messages between applicants and
 * companies via the Tenure platform.
 */

import * as React from 'react';
import {
  Application,
  JobPosting,
  User,
  CompanyProfile,
  ApplicantProfile,
} from '../models/index.js';
import { AppError } from '../types/errors.js';
import { UserRole } from '../types/enums.js';
import { parseObjectId } from '../utils/db.js';
import { assertApplicationOwnership, assertCompanyOwnsApplication } from '../utils/application.js';
import { sendApplicationMessage as sendEmail } from '../adapters/email.adapter.js';
import { ApplicationMessageEmail } from '../emails/ApplicationMessageEmail.js';
import type { SendApplicationMessageBody } from '../validation/applicationMessage.validation.js';

/**
 * Sends an email message from one party to the other.
 *
 * @param applicationId - The Application ObjectId string.
 * @param senderId      - Authenticated user's ObjectId string.
 * @param senderRole    - Role of the authenticated user.
 * @param payload       - Validated subject and messageBody from the request body.
 * @throws {AppError} `APPLICATION_NOT_FOUND` (404) when the application does not exist.
 * @throws {AppError} `FORBIDDEN` (403) when the sender does not own the relevant record.
 * @throws {AppError} `NOT_FOUND` (404) when a required User or CompanyProfile is missing.
 * @throws {AppError} `EXTERNAL_API_ERROR` (502) when the Resend API call fails.
 */
export async function sendApplicationMessage(
  applicationId: string,
  senderId: string,
  senderRole: UserRole,
  payload: SendApplicationMessageBody,
): Promise<void> {
  const appOid = parseObjectId(applicationId, 'applicationId');
  const senderOid = parseObjectId(senderId, 'senderId');

  if (senderRole === UserRole.Company) {
    await assertCompanyOwnsApplication(appOid, senderOid);
  } else {
    await assertApplicationOwnership(appOid, senderOid);
  }

  const application = await Application.findById(appOid).lean().exec();
  if (!application) {
    throw new AppError('APPLICATION_NOT_FOUND', 'Application not found', 404);
  }

  const posting = await JobPosting.findById(application.jobPostingId).lean().exec();
  if (!posting) {
    throw new AppError('NOT_FOUND', 'Job posting linked to this application was not found', 404);
  }

  const [applicantUser, companyUser, companyProfile, applicantProfile] = await Promise.all([
    User.findById(application.userId).select('email').lean().exec(),
    User.findById(posting.companyId).select('email').lean().exec(),
    CompanyProfile.findOne({ userId: posting.companyId }).select('companyName').lean().exec(),
    ApplicantProfile.findOne({ userId: application.userId })
      .select('firstName lastName')
      .lean()
      .exec(),
  ]);

  if (!applicantUser) {
    throw new AppError('NOT_FOUND', 'Applicant user record not found', 404);
  }
  if (!companyUser) {
    throw new AppError('NOT_FOUND', 'Company user record not found', 404);
  }
  if (!companyProfile) {
    throw new AppError('NOT_FOUND', 'Company profile not found', 404);
  }

  const companyName = companyProfile.companyName;
  const postingTitle = posting.title;
  const applicantName = applicantProfile
    ? `${applicantProfile.firstName} ${applicantProfile.lastName}`.trim()
    : applicantUser.email;

  let to: string;
  let replyTo: string;
  let senderName: string;

  if (senderRole === UserRole.Company) {
    to = applicantUser.email;
    replyTo = companyUser.email;
    senderName = companyName;
  } else {
    to = companyUser.email;
    replyTo = applicantUser.email;
    senderName = applicantName;
  }

  const component = React.createElement(ApplicationMessageEmail, {
    senderName,
    postingTitle,
    companyName,
    messageBody: payload.messageBody,
  });

  await sendEmail({
    replyTo,
    to,
    subject: payload.subject,
    component,
  });
}
