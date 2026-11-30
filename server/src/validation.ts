import { z } from 'zod';
export const createLinkSchema = z.object({
  url: z.string().trim().min(1, 'Please enter a URL.').max(2048, 'URL is too long.').url('Enter a valid URL including https://').refine(value => ['http:', 'https:'].includes(new URL(value).protocol), 'Only HTTP and HTTPS links are supported.'),
  customCode: z.string().trim().max(20, 'Short code must be 20 characters or fewer.').regex(/^[a-zA-Z0-9_-]*$/, 'Use only letters, numbers, hyphens or underscores.').optional().default('')
});
