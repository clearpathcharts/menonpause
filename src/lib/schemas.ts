
import { z } from 'zod';

export const DoctorPrepFormSchema = z.object({
  symptoms: z.string().optional(),
  duration: z.string().optional(),
  cycleChanges: z.string().optional(),
  moodChanges: z.string().optional(),
  sleepChanges: z.string().optional(),
  concerns: z.string().optional(),
  doctorQuestions: z.string().optional(),
  treatmentQuestions: z.string().optional(),
  privateNotes: z.string().optional(),
});

export type DoctorPrepFormValues = z.infer<typeof DoctorPrepFormSchema>;
