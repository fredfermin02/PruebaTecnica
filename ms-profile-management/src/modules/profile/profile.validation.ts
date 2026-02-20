import { z } from 'zod';

const addressSchema = z.object({
  street: z.string().min(1, 'Street is required').max(255),
  city: z.string().min(1, 'City is required').max(100),
  state: z.string().min(1, 'State is required').max(100),
  zipCode: z.string().min(1, 'Zip code is required').max(20),
  country: z.string().min(1, 'Country is required').max(100),
});

export const createProfileSchema = z.object({
  body: z.object({
    firstName: z
      .string()
      .min(1, 'First name is required')
      .max(100, 'First name must be 100 characters or less')
      .trim(),
    lastName: z
      .string()
      .min(1, 'Last name is required')
      .max(100, 'Last name must be 100 characters or less')
      .trim(),
    cellphone: z
      .string()
      .min(1, 'Cellphone is required')
      .max(20)
      .regex(/^\+?[\d\s\-()]+$/, 'Invalid cellphone format'),
    email: z
      .string()
      .min(1, 'Email is required')
      .max(255)
      .email('Invalid email format')
      .toLowerCase()
      .trim(),
    address: addressSchema,
  }),
});

export const updateProfileSchema = z.object({
  body: z.object({
    firstName: z.string().min(1).max(100).trim().optional(),
    lastName: z.string().min(1).max(100).trim().optional(),
    cellphone: z
      .string()
      .min(1)
      .max(20)
      .regex(/^\+?[\d\s\-()]+$/, 'Invalid cellphone format')
      .optional(),
    email: z.string().max(255).email('Invalid email format').toLowerCase().trim().optional(),
    address: addressSchema.partial().optional(),
  }).refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field must be provided for update',
  }),
  params: z.object({
    id: z.string().min(1, 'Profile ID is required'),
  }),
});

export const profileIdParamSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'Profile ID is required'),
  }),
});

export const paginationQuerySchema = z.object({
  query: z.object({
    page: z.coerce.number().int().positive().default(1),
    limit: z.coerce.number().int().positive().max(100).default(10),
    search: z.string().optional(),
  }),
});

export type CreateProfileInput = z.infer<typeof createProfileSchema>['body'];
export type UpdateProfileInput = z.infer<typeof updateProfileSchema>['body'];
