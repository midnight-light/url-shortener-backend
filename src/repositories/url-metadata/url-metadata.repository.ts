import { Service } from 'typedi';
import { PrismaClient, UrlOpenGraphMetadata } from '@/generated/prisma';
import { Logger } from '@/lib/logger';
import { ICreateUrlMetadataDto } from './url-metadata.types';

@Service()
export class UrlMetadataRepository {
  private readonly logger = new Logger(UrlMetadataRepository.name);
  constructor(private readonly prisma: PrismaClient) {}

  async findByUrl(url: string): Promise<UrlOpenGraphMetadata | null> {
    this.logger.info(`${this.findByUrl.name} Finding URL metadata for: ${url}`);
    return this.prisma.urlOpenGraphMetadata.findUnique({
      where: { url },
    });
  }

  async findBySlug(slug: string): Promise<UrlOpenGraphMetadata | null> {
    this.logger.info(`${this.findBySlug.name} Finding URL metadata for slug: ${slug}`);
    return this.prisma.urlOpenGraphMetadata.findUnique({
      where: { slug },
    });
  }

  async upsert(data: ICreateUrlMetadataDto): Promise<UrlOpenGraphMetadata> {
    this.logger.info(`${this.upsert.name} Upserting URL metadata for: ${data.url}`);
    return this.prisma.urlOpenGraphMetadata.upsert({
      where: { url: data.url },
      create: data,
      update: {
        title: data.title,
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        updatedAt: new Date(),
      },
    });
  }
}
