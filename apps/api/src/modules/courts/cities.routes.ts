import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { citySchema, successBodySchema } from '@quadrativa/contracts';
import type { CourtsService } from './courts.service.ts';

const citiesResponse = { response: { 200: successBodySchema(citySchema.array()) } };

// Here, not in `geo`: the count comes from the courts, and `geo` importing them would close a cycle.
export const citiesRoutes =
  (courts: CourtsService): FastifyPluginAsyncZod =>
  async (app) => {
    app.get('/cities', { schema: citiesResponse }, async () => ({ data: await courts.listCitiesWithCourtCount() }));
  };
