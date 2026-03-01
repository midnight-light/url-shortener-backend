import { Logger } from '@/lib/logger';
import { Service } from 'typedi';
import { IUrlMetadataResult } from './types/url-metada-result.types';
import { assertSafeUrl } from '@/utils/ssrf-guard';
import { ParseUrlRequestDto } from '../dtos/request/parse-url.request.dto';
import { BadRequestError } from '@/exceptions/app-error';
import { randomUUID } from 'node:crypto';
import { UrlOpenGraphMetadata } from '@/generated/prisma/default';
import ogs from 'open-graph-scraper';
import { UrlMetadataRepository } from '@/repositories/url-metadata/url-metadata.repository';
import { config } from '@/config';
import { OpenGraphUtils } from '@/utils/open-graph-utls';

@Service()
export class UrlMetadataService {
  private readonly logger = new Logger(UrlMetadataService.name);

  constructor(private readonly urlMetadataRepo: UrlMetadataRepository) {}

  async parseAndSave(dto: ParseUrlRequestDto): Promise<IUrlMetadataResult> {
    await assertSafeUrl(dto.url);

    if (!dto.forceRefresh) {
      this.logger.info(`Checking for cached metadata for: ${dto.url}`);
      const cachedData = await this.urlMetadataRepo.findByUrl(dto.url);
      if (cachedData) {
        return this.toResult(cachedData);
      }
    }

    let ogData;
    try {
      ogData = await this.fetchOgMetadata(dto.url);
    } catch (error) {
      this.logger.error(`Error fetching Open Graph metadata for: ${dto.url}`, error);
      throw new BadRequestError(`Could not fetch metadata for the provided URL: ${dto.url}`);
    }

    const slug = this.generateSlug();

    const urlMetadata = await this.urlMetadataRepo.upsert({
      url: dto.url,
      title: ogData.title,
      description: ogData.description,
      imageUrl: ogData.imageUrl,
      slug,
    });

    this.logger.info(`Parsed and cached metadata for: ${dto.url}`);
    return this.toResult(urlMetadata);
  }

  private async fetchOgMetadata(url: string): Promise<{
    title: string;
    description?: string;
    imageUrl?: string;
  }> {
    this.logger.info(`${this.fetchOgMetadata.name} Fetching Open Graph metadata for: ${url}`);

    const { error, result } = await ogs({
      url,
      timeout: 5_000,
      fetchOptions: {
        redirect: 'follow',
      },
    });

    this.logger.info(`OGS result: ${JSON.stringify(result, null, 2)}`);

    if (error) {
      this.logger.warn(`OGS failed for "${url}": ${JSON.stringify(result.error)}`);
      throw new BadRequestError(`Could not fetch metadata for the provided URL: ${url}`);
    }
    const title = OpenGraphUtils.getTitle(result, url);
    const description = OpenGraphUtils.getDescription(result);
    const imageUrl = OpenGraphUtils.getImageUrl(result);

    return { title, description, imageUrl };
  }

  private generateSlug(): string {
    const slug = randomUUID().replace(/-/g, '').slice(0, 8);
    return slug;
  }

  private toResult(record: UrlOpenGraphMetadata): IUrlMetadataResult {
    const domain = config.app.isDevelopment ? `${config.app.host}:${config.app.port}` : config.app.host;
    const shortUrl = `${config.app.schema}://${domain}/${record.slug}`;
    return {
      originalUrl: record.url,
      title: record.title,
      ...(record.description ? { description: record.description } : {}),
      ...(record.imageUrl ? { image: record.imageUrl } : {}),
      shortUrl,
    };
  }
}
