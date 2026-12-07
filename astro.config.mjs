// @ts-check
import { defineConfig } from 'astro/config';
import { site } from './src/data/site.ts';
import { validateSite } from './src/data/validate.ts';

validateSite(site);

export default defineConfig({
  site: site.url,
  output: 'static',
  // Astro's developer toolbar only shows on the local preview; off so the page looks as it will live.
  devToolbar: { enabled: false },
  // Pages live at /<page>/index.html, which Cloudflare and Apache both serve at /<page>/.
  // Linking to that form directly avoids a redirect on every click.
  trailingSlash: 'always',
  // Astro's HTML compression drops the space at line breaks next to elements and {expressions}.
  // Hosts gzip/brotli the HTML anyway.
  compressHTML: false,
  // No Markdown code blocks on this site; Shiki's inline styles would also conflict with the CSP.
  markdown: { syntaxHighlight: false },
  security: {
    // Emits a hash-based Content-Security-Policy <meta> tag on every page.
    // frame-ancestors cannot be set via <meta>; it lives in public/_headers and public/.htaccess.
    csp: {
      directives: [
        "default-src 'self'",
        "img-src 'self' data:",
        "font-src 'self'",
        "connect-src 'self' https://script.google.com https://script.googleusercontent.com",
        "form-action 'self' https://script.google.com",
        "base-uri 'self'",
        "object-src 'none'",
      ],
    },
  },
});
