import { z } from 'zod';

export const courtTypeSchema = z.enum(['futsal', 'society']);
export type CourtType = z.infer<typeof courtTypeSchema>;

export const citySchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  state: z.string().length(2),
  isPilot: z.boolean(),
  publishedCourtCount: z.int().nonnegative(),
});
export type City = z.infer<typeof citySchema>;

export const courtSchema = z.object({
  id: z.uuid(),
  name: z.string().min(1),
  courtType: courtTypeSchema,
  neighborhood: z.string().min(1),
  surface: z.string().min(1),
  hourlyPriceCents: z.int().positive(),
});
export type Court = z.infer<typeof courtSchema>;

/** Body of every successful response: `{ data }`. */
export const successBodySchema = <T extends z.ZodType>(data: T) => z.object({ data });

export const errorCodeSchema = z.enum([
  'city_not_found',
  'invalid_request',
  'route_not_found',
  'internal_error',
  'service_unavailable',
]);
export type ErrorCode = z.infer<typeof errorCodeSchema>;

/** Body of every error response. Strict, so an internal detail added by mistake breaks the contract. */
export const errorBodySchema = z.strictObject({
  error: z.strictObject({
    code: errorCodeSchema,
    /** Name of the invalid field, only with `invalid_request`. */
    field: z.string().min(1).optional(),
  }),
});
export type ErrorBody = z.infer<typeof errorBodySchema>;
