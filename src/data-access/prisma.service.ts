import { Inject, Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common';

import { type Configuration, configuration } from '@/config/configuration.js';
import { DATABASE_SCHEMA } from '@/config/database-schema.js';
import { PrismaClient } from '@/generated/prisma/client.js';

import { createPrismaPgAdapter } from './prisma-pg-adapter.js';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor(@Inject(configuration.KEY) config: Configuration) {
    const poolUrl = config.database.poolUrl?.trim();
    const databaseUrl = poolUrl || config.database.url?.trim();
    super({
      adapter: createPrismaPgAdapter({
        databaseUrl,
        schema: DATABASE_SCHEMA.app,
        transactionPool: Boolean(poolUrl),
      }),
      transactionOptions: {
        maxWait: 30_000,
        timeout: 60_000,
      },
    });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
