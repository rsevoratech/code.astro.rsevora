import { existsSync } from 'node:fs';
import { join } from 'node:path';
import type { SiteConfig } from './site';

/**
 * Fails the build early when business details in `site.ts` are malformed,
 * so a typo in a phone number or URL never reaches production.
 */
export function validateSite(config: SiteConfig): void {
  const problems: string[] = [];
  const check = (ok: boolean, message: string) => {
    if (!ok) problems.push(message);
  };
  const isHttpsUrl = (value: string) => URL.canParse(value) && new URL(value).protocol === 'https:';

  check(isHttpsUrl(config.url), `url must be an https:// URL (got "${config.url}")`);
  check(/^\+\d[\d ]{9,16}$/.test(config.contact.phone), 'contact.phone must look like "+91 83004 53204"');
  check(/^\d{10,15}$/.test(config.contact.whatsapp), 'contact.whatsapp must be digits only, with country code');
  check(/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contact.email), 'contact.email must be a valid email address');

  for (const [name, url] of Object.entries(config.social)) {
    check(url === '' || isHttpsUrl(url), `social.${name} must be empty or an https:// URL`);
  }
  check(config.formEndpoint === '' || isHttpsUrl(config.formEndpoint), 'formEndpoint must be empty or an https:// URL');
  check(config.bookingUrl === '' || isHttpsUrl(config.bookingUrl), 'bookingUrl must be empty or an https:// URL');
  check(
    config.companyProfile === '' || existsSync(join(process.cwd(), 'public', config.companyProfile)),
    `company profile not found: public${config.companyProfile}`,
  );

  if (problems.length > 0) {
    throw new Error(`Invalid settings in src/data/site.ts:\n  - ${problems.join('\n  - ')}`);
  }
}
