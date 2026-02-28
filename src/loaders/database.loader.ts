import { PrismaClient } from '@/generated/prisma';
import { Container } from 'typedi';
import type {
  MicroframeworkLoader,
  MicroframeworkSettings,
} from 'microframework-w3tec';
import { Logger } from '@/lib/logger';

export const databaseLoader: MicroframeworkLoader = async (
  settings: MicroframeworkSettings | undefined,
) => {
  const log = new Logger(databaseLoader.name);

  const prisma = new PrismaClient({
    log: ['error', 'warn'],
  });

  await prisma.$connect();
  log.info('Database connected successfully');

  Container.set(PrismaClient, prisma);

  if (settings) {
    settings.setData('prisma', prisma);
    settings.onShutdown(async () => {
      log.info('Closing database connection...');
      await prisma.$disconnect();
    });
  }
};
