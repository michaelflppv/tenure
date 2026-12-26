import { z } from 'zod';

export interface Appointment {
  id: string;
  applicationId: string;
  title: string;
  startDateTime: string;
  endDateTime?: string;
  callLink?: string;
  location?: string;
  sentAt?: string;
}

export const CreateAppointmentSchema = z.object({
  applicationId: z.string().min(1, 'Application is required'),
  title: z.string().min(1, 'Title is required'),
  startDateTime: z.iso.datetime('Start date is required'),
  endDateTime: z.iso.datetime().optional(),
  callLink: z.url('Must be a valid URL').optional().or(z.literal('')),
  location: z.string().optional(),
});
