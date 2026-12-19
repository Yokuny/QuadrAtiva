import { citySchema } from '@quadrativa/contracts';
import { queryOptions } from '@tanstack/react-query';
import { z } from 'zod';
import { request } from '../lib/request.ts';

// The migration creates the cities, so an empty list is a failure: without a city the app has nothing to show.
const citiesSchema = z.array(citySchema).min(1);

export const citiesQuery = () =>
  queryOptions({
    queryKey: ['cities'],
    queryFn: ({ signal }) => request('/cities', citiesSchema, signal),
  });
