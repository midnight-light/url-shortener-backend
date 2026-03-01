import { NotFoundError } from '@/exceptions/app-error';
import { Logger } from '@/lib/logger';
import { UrlMetadataRepository } from '@/repositories/url-metadata/url-metadata.repository';
import { Service } from 'typedi';
import { ResolveSlugResponseDto } from './dto/resolve-slug.response.dto';

@Service()
export class RedirectService {
  private readonly logger = new Logger(RedirectService.name);
  constructor(private readonly urlMetadataRepository: UrlMetadataRepository) {}

  async resolveSlug(slug: string): Promise<ResolveSlugResponseDto> {
    this.logger.info(`${this.resolveSlug.name} Resolving slug: ${slug}`);

    const urlMetadata = await this.urlMetadataRepository.findBySlug(slug);

    if (!urlMetadata) {
      throw new NotFoundError('URL metadata not found');
    }

    return new ResolveSlugResponseDto(urlMetadata.url);
  }
}
