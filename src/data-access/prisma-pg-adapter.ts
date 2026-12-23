import { PrismaPg } from '@prisma/adapter-pg';

const DEFAULT_CONNECTION_TIMEOUT_MS = 5_000;
const DEFAULT_IDLE_TIMEOUT_MS = 300_000;
const DEFAULT_POOLED_CLIENT_LIMIT = 5;

function parsePositiveInteger(value: string | null): number | undefined {
  if (!value) {
    return undefined;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined;
}

export function createPrismaPgAdapter({
  databaseUrl,
  schema,
  transactionPool = false,
}: {
  databaseUrl: string | undefined;
  schema?: string;
  transactionPool?: boolean;
}): PrismaPg {
  if (!databaseUrl) {
    throw new Error('DATABASE_URL is required to create the Prisma PostgreSQL adapter');
  }

  const url = new URL(databaseUrl);
  const resolvedSchema = schema ?? url.searchParams.get('schema')?.trim() ?? undefined;
  if (resolvedSchema && !/^[a-z_][a-z0-9_]*$/.test(resolvedSchema)) {
    throw new Error('Invalid PostgreSQL schema for the Prisma adapter');
  }

  const max =
    parsePositiveInteger(url.searchParams.get('connection_limit')) ??
    (transactionPool ? DEFAULT_POOLED_CLIENT_LIMIT : undefined);
  const connectTimeoutSeconds = parsePositiveInteger(url.searchParams.get('connect_timeout'));
  const existingOptions = url.searchParams.get('options')?.trim();

  if (url.searchParams.get('sslmode') === 'require' && !url.searchParams.has('uselibpqcompat')) {
    url.searchParams.set('uselibpqcompat', 'true');
  }

  url.searchParams.delete('schema');
  url.searchParams.delete('connection_limit');
  url.searchParams.delete('connect_timeout');
  url.searchParams.delete('pool_timeout');

  if (transactionPool) {
    if (existingOptions) {
      throw new Error('DATABASE_POOL_URL must not contain PostgreSQL startup options');
    }
    url.searchParams.delete('options');
  } else if (resolvedSchema) {
    const searchPath = resolvedSchema === 'public' ? 'public' : `${resolvedSchema},public`;
    url.searchParams.set(
      'options',
      [existingOptions, `-c search_path=${searchPath}`].filter(Boolean).join(' '),
    );
  }

  return new PrismaPg(
    {
      connectionString: url.toString(),
      connectionTimeoutMillis: connectTimeoutSeconds
        ? connectTimeoutSeconds * 1_000
        : DEFAULT_CONNECTION_TIMEOUT_MS,
      idleTimeoutMillis: DEFAULT_IDLE_TIMEOUT_MS,
      ...(max ? { max } : {}),
    },
    resolvedSchema ? { schema: resolvedSchema } : undefined,
  );
}
