import { z } from 'zod';

export const UserRoleEnum = z.enum(['USER', 'MODERATOR', 'ADMIN', 'SUPER_ADMIN']);
export type UserRole = z.infer<typeof UserRoleEnum>;

export const SignUpSchema = z.object({
  name: z.string().trim().min(2, 'Full name is required').max(80),
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters')
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, 'Letters, numbers, and underscores only'),
  email: z.string().trim().email('Valid email required'),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(128),
  contact: z.string().trim().min(6).max(20).optional(),
  city: z.string().trim().min(2).max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
});
export type SignUpInput = z.infer<typeof SignUpSchema>;

export const LoginSchema = z.object({
  email: z.string().trim().email('Valid email required'),
  password: z.string().min(1, 'Password is required'),
});
export type LoginInput = z.infer<typeof LoginSchema>;

export const UpdateProfileSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  bio: z.string().trim().max(400).optional(),
  contact: z.string().trim().min(6).max(20).optional(),
  address: z.string().trim().max(240).optional(),
  city: z.string().trim().max(80).optional(),
  pincode: z.string().trim().max(12).optional(),
  image: z.string().url().optional(),
});
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
