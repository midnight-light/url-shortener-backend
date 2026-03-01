import { Body, HttpCode, JsonController, Post } from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { ParseUrlRequestDto } from './dtos/request/parse-url.request.dto';
import { Logger } from '@/lib/logger';
import { IResponseDto } from '../dto/response.dto.types';
import { UrlMetadataService } from './services/url-metadata.service';

import { UrlMetadataDto, UrlMetadataResponseDto } from './dtos/response/url-opengraph.response.dto';
import { IUrlMetadataResult } from './services/types/url-metada-result.types';

@Service()
@JsonController('/urls-metadata')
export class ParseUrlMetadataController {
  private readonly logger = new Logger(ParseUrlMetadataController.name);

  constructor(private readonly urlMetadataService: UrlMetadataService) {}

  @Post('/parse')
  @HttpCode(200)
  @OpenAPI({
    summary: 'Parse and save Open Graph metadata by URL',
    description: `Fetches og:title, og:description, og:image from the target page.
      Results are cached in the database. Use forceRefresh to bypass cache.`,
  })
  @ResponseSchema(UrlMetadataResponseDto)
  async parseUrlMetadata(@Body() body: ParseUrlRequestDto): Promise<IResponseDto<UrlMetadataDto>> {
    this.logger.info(`${this.parseUrlMetadata.name} for url: ${body.url}`);

    const parsedData = await this.urlMetadataService.parseAndSave(body);

    return this.toResponseDto(parsedData);
  }

  private async toResponseDto(data: IUrlMetadataResult): Promise<IResponseDto<UrlMetadataDto>> {
    return { ok: true, data };
  }
}
