import { z } from 'zod';

// The browser sends an origin with no path and no trailing slash; one written differently would never match.
const originSchema = z.string().refine((value) => URL.parse(value)?.origin === value);

const envSchema = z.object({
  DATABASE_URL: z.url({ protocol: /^postgres(ql)?$/ }),
  API_PORT: z.coerce.number().int().min(1).max(65_535),
  CORS_ORIGINS: z
    .string()
    .transform((list) => list.split(',').map((origin) => origin.trim()))
    .pipe(z.array(originSchema)),
});
export type Env = z.infer<typeof envSchema>;

/** Names every variable with a problem, and never its value: `DATABASE_URL` has a password. */
export const parseEnv = (source: NodeJS.ProcessEnv): Env => {
  const result = envSchema.safeParse(source);
  if (result.success) return result.data;
  const names = new Set(result.error.issues.map(({ path }) => path[0]));
  throw new Error(`Variável de ambiente ausente ou inválida: ${[...names].join(', ')}`);
};
