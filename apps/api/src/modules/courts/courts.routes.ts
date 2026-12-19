import type { FastifyPluginAsyncZod } from '@fastify/type-provider-zod';
import { courtSchema, courtTypeSchema, successBodySchema } from '@quadrativa/contracts';
import { z } from 'zod';
import type { CourtsService } from './courts.service.ts';

const listCourts = {
  params: z.object({ cityId: z.uuid() }),
  querystring: z.object({ type: courtTypeSchema.optional() }),
  response: { 200: successBodySchema(courtSchema.array()) },
};

export const courtsRoutes =
  (courts: CourtsService): FastifyPluginAsyncZod =>
  async (app) => {
    app.get('/cities/:cityId/courts', { schema: listCourts }, async ({ params, query }) => ({
      data: await courts.listByCity(params.cityId, query.type),
    }));
  };
