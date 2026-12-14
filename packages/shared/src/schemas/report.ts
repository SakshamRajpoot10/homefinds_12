import { z } from 'zod';

export const ReportTargetTypeEnum = z.enum(['LISTING', 'USER', 'MESSAGE']);
export type ReportTargetType = z.infer<typeof ReportTargetTypeEnum>;

export const CreateReportSchema = z.object({
  targetType: ReportTargetTypeEnum,
  targetId: z.string().uuid(),
  reason: z.enum([
    'PROHIBITED_ITEM',
    'SCAM_OR_FRAUD',
    'MISLEADING_CONDITION',
    'HARASSMENT',
    'SPAM',
    'OTHER',
  ]),
  details: z.string().trim().min(10, 'Please provide brief details').max(1500),
});
export type CreateReportInput = z.infer<typeof CreateReportSchema>;
