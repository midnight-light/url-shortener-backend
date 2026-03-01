/**
 * @description Response DTO for resolving a slug to an original URL
 * @property {string} originalUrl - The original URL that the slug resolves to
 * @example { "originalUrl": "https://github.com/expressjs/express" }
 */
export class ResolveSlugResponseDto {
  originalUrl!: string;

  constructor(originalUrl: string) {
    this.originalUrl = originalUrl;
  }
}
