import { z } from 'zod';

export const SendMessageSchema = z.object({
  conversationId: z.string().uuid(),
  body: z.string().trim().min(1, 'Message cannot be empty').max(2000),
  attachmentUrl: z.string().url().optional(),
});
export type SendMessageInput = z.infer<typeof SendMessageSchema>;

export const StartConversationSchema = z.object({
  listingId: z.string().uuid(),
  initialMessage: z.string().trim().min(1).max(2000),
});
export type StartConversationInput = z.infer<typeof StartConversationSchema>;
