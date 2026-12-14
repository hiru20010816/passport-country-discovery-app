import { z } from 'zod';
export const loginSchema = z.object({ username: z.string().min(3, 'Enter a valid username'), password: z.string().min(6, 'Password must be at least 6 characters') });
export const registerSchema = z.object({ name: z.string().min(2, 'Enter your name'), username: z.string().min(3, 'Username must be at least 3 characters'), email: z.email('Enter a valid email'), password: z.string().min(6, 'Password must be at least 6 characters') });
export const profileSchema = z.object({
  firstName: z.string().trim().min(1, 'Enter your first name.'),
  lastName: z.string().trim(),
  email: z.email('Enter a valid email address.'),
});
export type LoginValues = z.infer<typeof loginSchema>;
