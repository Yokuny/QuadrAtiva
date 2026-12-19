import { createDb } from '@quadrativa/db';
import { buildApp } from './app.ts';
import { parseEnv } from './config/env.ts';

const env = parseEnv(process.env);
const db = createDb(env.DATABASE_URL);
const app = buildApp({ db, corsOrigins: env.CORS_ORIGINS });
app.addHook('onClose', () => db.destroy());

// Answers what is in progress, closes the database and lets the process end. A second signal ends it at once.
for (const signal of ['SIGINT', 'SIGTERM'] as const) process.once(signal, () => app.close());

await app.listen({ port: env.API_PORT });
