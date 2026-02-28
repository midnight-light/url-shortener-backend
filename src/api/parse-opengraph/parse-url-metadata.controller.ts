import { Body, Get, HttpCode, JsonController } from 'routing-controllers';
import { OpenAPI, ResponseSchema } from 'routing-controllers-openapi';
import { Service } from 'typedi';
import { UrlOpenGraphMetadataResponseDto } from './dtos/response/url-opengraph.response.dto';
import { ParseUrlRequestDto } from './dtos/request/url-opengraph.request.dto';
import { Logger } from '@/lib/logger';

@Service()
@JsonController('/urls-metadata')
export class ParseUrlMetadataController {
  private readonly logger = new Logger(ParseUrlMetadataController.name);
  @Get('/parse')
  @HttpCode(202)
  @OpenAPI({
    summary: 'parse metadata by url',
  })
  @ResponseSchema(UrlOpenGraphMetadataResponseDto)
  async parseUrlMetadata(@Body() body: ParseUrlRequestDto) {
    this.logger.info(
      `Parsing open graph for: ${JSON.stringify(body, null, 2)}`,
    );
    return { success: false, data: {} };
  }
}
