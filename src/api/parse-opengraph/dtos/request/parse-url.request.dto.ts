import { IsUrl, IsOptional, IsBoolean } from 'class-validator';
import { JSONSchema } from 'class-validator-jsonschema';

export class ParseUrlRequestDto {
  @IsUrl({ require_protocol: true, protocols: ['http', 'https'] })
  @JSONSchema({
    description: 'URL to fetch Open Graph metadata from',
    example: 'https://github.com/expressjs/express',
  })
  url!: string;

  @IsOptional()
  @IsBoolean()
  @JSONSchema({
    description: 'Force refresh cached metadata, rewrite metadata in database',
    example: false,
    default: false,
  })
  forceRefresh?: boolean;
}
