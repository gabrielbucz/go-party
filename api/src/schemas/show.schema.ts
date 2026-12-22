import { z } from 'zod';

export const listShowsQuerySchema = z.object({
  status: z.enum(['LIVE', 'TODAY', 'UPCOMING', 'ENDED']).optional(),
});

export const createShowSchema = z.object({
  title: z.string().min(2),
  artist: z.string().min(2),
  startTime: z.coerce.date(),
  endTime: z.coerce.date(),
  entryPrice: z.coerce.number().min(0).default(0),
  priceType: z.enum(['ENTRY', 'COVER']).default('ENTRY'),
  description: z.string().optional(),
  placeId: z.string().uuid(),
});