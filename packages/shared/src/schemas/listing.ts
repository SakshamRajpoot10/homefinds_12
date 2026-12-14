import { z } from 'zod';

export const ListingTypeEnum = z.enum(['sell', 'rent', 'donate']);
export type ListingType = z.infer<typeof ListingTypeEnum>;

export const ConditionGradeEnum = z.enum([
  'NEW_WITH_TAGS',
  'LIKE_NEW',
  'GOOD',
  'FAIR',
  'FOR_PARTS',
]);
export type ConditionGrade = z.infer<typeof ConditionGradeEnum>;

export const ListingStatusEnum = z.enum([
  'DRAFT',
  'PENDING_REVIEW',
  'ACTIVE',
  'RESERVED',
  'SOLD',
  'REJECTED',
  'EXPIRED',
  'ARCHIVED',
]);
export type ListingStatus = z.infer<typeof ListingStatusEnum>;

export const LISTING_CATEGORIES = [
  'Furniture',
  'Lighting',
  'Kitchen & Dining',
  'Home Decor',
  'Appliances',
  'Storage & Organization',
  'Textiles & Rugs',
  'Garden & Outdoor',
  'Electronics',
  'Books & Media',
] as const;

export const CreateListingSchema = z.object({
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(3000),
  category: z.string().trim().min(2).max(60),
  subcategory: z.string().trim().max(60).optional(),
  type: ListingTypeEnum,
  price: z.number().min(0, 'Price cannot be negative').max(10_000_000),
  originalPrice: z.number().min(0).max(10_000_000).optional(),
  rentPeriod: z.enum(['DAY', 'WEEK', 'MONTH']).optional(),
  condition: ConditionGradeEnum,
  defectsDisclosure: z.string().trim().max(1000).optional(),
  brand: z.string().trim().max(80).optional(),
  material: z.string().trim().max(80).optional(),
  color: z.string().trim().max(40).optional(),
  dimensions: z.string().trim().max(80).optional(),
  deliveryAvailable: z.boolean().default(false),
  pincode: z.string().trim().regex(/^[A-Za-z0-9\s-]{3,12}$/, 'Enter a valid postal/PIN code'),
  city: z.string().trim().min(2).max(80),
  locality: z.string().trim().max(120).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  mediaUrls: z.array(z.string().url()).min(1, 'At least one image is required').max(10),
  videoUrl: z.string().url().optional(),
  isDraft: z.boolean().default(false),
});

export type CreateListingInput = z.infer<typeof CreateListingSchema>;

export const UpdateListingSchema = CreateListingSchema.partial().extend({
  status: ListingStatusEnum.optional(),
});
export type UpdateListingInput = z.infer<typeof UpdateListingSchema>;

export const SearchListingsQuerySchema = z.object({
  q: z.string().trim().max(120).optional(),
  type: ListingTypeEnum.optional(),
  category: z.string().trim().max(60).optional(),
  condition: ConditionGradeEnum.optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  pincode: z.string().trim().max(12).optional(),
  lat: z.coerce.number().min(-90).max(90).optional(),
  lng: z.coerce.number().min(-180).max(180).optional(),
  radiusKm: z.coerce.number().min(1).max(500).default(25),
  deliveryAvailable: z.coerce.boolean().optional(),
  sort: z.enum(['relevance', 'newest', 'price_asc', 'price_desc', 'distance', 'popular']).default('newest'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(60).default(20),
});
export type SearchListingsQuery = z.infer<typeof SearchListingsQuerySchema>;
