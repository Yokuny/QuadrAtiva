import { type CourtType, courtSchema } from '@quadrativa/contracts';
import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { request } from '../lib/request.ts';

/** Without a type, the courts of both. The city is in the key, so a late answer never shows in another city. */
export const courtsQuery = (cityId: string, type: CourtType | undefined) =>
  queryOptions({
    queryKey: ['courts', cityId, type ?? 'all'],
    queryFn: ({ signal }) =>
      request(`/cities/${cityId}/courts${type ? `?type=${type}` : ''}`, z.array(courtSchema), signal),
  });
