import 'dotenv/config';
import { defineConfig } from 'prisma/config';

import { DATABASE_SCHEMA } from './src/config/database-schema.js';

const databaseUrl = process.env.DATABASE_URL?.trim();

function withDatabaseSchema(rawUrl: string): string {
  const url = new URL(rawUrl);
  url.searchParams.set('schema', DATABASE_SCHEMA.app);
  return url.toString();
}

export default defineConfig({
  schema: './prisma',
  migrations: {
    path: './prisma/migrations',
  },
  ...(databaseUrl ? { datasource: { url: withDatabaseSchema(databaseUrl) } } : {}),
});
