import type { OgObject as OgObjectResult } from 'open-graph-scraper/types/lib/types';

export class OpenGraphUtils {
  static getTitle(result: OgObjectResult, url: string): string {
    const title =
      result.ogTitle ??
      result.twitterTitle ??
      result.dcTitle ??
      ((result.jsonLD?.[0] as Record<string, unknown> | undefined)?.['name'] as string | undefined) ??
      new URL(url).hostname;

    return title;
  }

  static getDescription(result: OgObjectResult): string | undefined {
    return result.ogDescription ?? result.twitterDescription ?? result.dcDescription;
  }

  static getImageUrl(result: OgObjectResult): string | undefined {
    return result.ogImage?.[0]?.url ?? result.twitterImage?.[0]?.url;
  }
}
