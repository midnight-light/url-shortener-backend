import {
  IsBoolean,
  IsOptional,
  IsString,
  IsUrl,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { JSONSchema } from 'class-validator-jsonschema';

class UrlOpenGraphMetadata {
  @IsString()
  @JSONSchema({
    description: 'Page title from og:title or <title> tag',
    example:
      'Express - Fast, unopinionated, minimalist web framework for Node.js',
  })
  title!: string;

  @IsOptional()
  @IsString()
  @JSONSchema({
    description: 'Page description from og:description or meta description',
    example: 'Fast, unopinionated, minimalist web framework for Node.js',
  })
  description?: string;

  @IsOptional()
  @IsUrl()
  @JSONSchema({
    description: 'Preview image URL from og:image',
    example:
      'https://repository-images.githubusercontent.com/237159695/image.png',
  })
  image?: string;
}

class UrlOpenGraphMetadataData {
  @IsUrl()
  @JSONSchema({
    description: 'Original URL that was parsed',
    example: 'https://github.com/expressjs/express',
  })
  originalUrl!: string;

  @ValidateNested()
  @Type(() => UrlOpenGraphMetadata)
  metadata!: UrlOpenGraphMetadata;

  @IsUrl()
  @JSONSchema({
    description: 'Shortened URL',
    example: 'https://short.url/1234567890',
  })
  shortenedUrl!: string;
}

export class UrlOpenGraphMetadataResponseDto {
  @IsBoolean()
  @JSONSchema({ example: true })
  success!: boolean;

  @ValidateNested()
  @Type(() => UrlOpenGraphMetadataData)
  data!: UrlOpenGraphMetadataData;
}
