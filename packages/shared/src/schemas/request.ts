import { z } from 'zod';

export const RequestStatusEnum = z.enum([
  'PENDING',
  'ACCEPTED',
  'REJECTED',
  'COUNTERED',
  'WITHDRAWN',
  'COMPLETED',
  'EXPIRED',
]);
export type RequestStatus = z.infer<typeof RequestStatusEnum>;

export const CreateRequestOfferSchema = z.object({
  listingId: z.string().uuid(),
  offeredPrice: z.number().min(0).max(10_000_000).optional(),
  message: z.string().trim().max(1000).optional(),
  proposedPickupAt: z.string().datetime().optional(),
});
export type CreateRequestOfferInput = z.infer<typeof CreateRequestOfferSchema>;

export const UpdateRequestOfferSchema = z.object({
  status: z.enum(['ACCEPTED', 'REJECTED', 'COUNTERED', 'WITHDRAWN', 'COMPLETED']),
  counterPrice: z.number().min(0).max(10_000_000).optional(),
  note: z.string().trim().max(500).optional(),
});
export type UpdateRequestOfferInput = z.infer<typeof UpdateRequestOfferSchema>;
