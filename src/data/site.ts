export interface SiteConfig {
  name: string;
  legalName: string;
  tagline: string;
  description: string;
  url: string;
  contact: {
    phone: string;
    whatsapp: string;
    whatsappMessage: string;
    email: string;
    city: string;
    serviceArea: string;
    responseTime: string;
  };
  social: Record<string, string>;
  formEndpoint: string;
  bookingUrl: string;
  companyProfile: string;
  registrations: readonly string[];
}

/**
 * Single source of truth for business details.
 * Edit contact info, domain and links here — every page reads from this file. Checked at build time (validate.ts).
 *
 * Empty strings / empty lists hide the related element on the site, so nothing half-finished is ever shown.
 */
export const site = {
  name: 'Rsevora',
  // Registered company name, shown in the footer. Leave empty until registered.
  legalName: '',
  tagline: 'You run the business. We run the IT.',
  description:
    'Rsevora builds, runs and continuously improves custom software, enterprise applications, cloud platforms and data & AI solutions for growing businesses and enterprises — on any technology.',

  // The live address. Canonical URLs, the sitemap and the share image (og.png) are built from it.
  // TODO: switch to the real domain once it is bought and connected (docs/DEPLOYMENT.md).
  url: 'https://code-astro-rsevora.rsevoratech.workers.dev',

  contact: {
    phone: '+91 83004 53204',
    // Digits only, with country code.
    whatsapp: '918300453204',
    whatsappMessage: 'Hello Rsevora, I would like to discuss a project.',
    email: 'rsevoratech@gmail.com',
    // Shown beside the contact details. Leave empty to hide.
    city: '',
    serviceArea: 'India and abroad',
    responseTime: 'within one working day',
  },

  // Leave empty to hide from the site.
  social: {
    linkedin: '',
    github: '',
    instagram: '',
  },

  // Google Apps Script web app URL (apps-script/lead-handler.gs). Leave empty to fall back to WhatsApp / email.
  formEndpoint: '',

  // Online booking page (Cal.com, Calendly…). Empty: "Book a meeting" buttons lead to the enquiry form instead.
  bookingUrl: '',

  // Company profile PDF in /public, e.g. '/rsevora-company-profile.pdf'. Empty hides the download buttons.
  companyProfile: '',

  // Registrations and certifications shown under the client list, e.g. 'Udyam (MSME) registered'.
  registrations: [] as string[],
} as const satisfies SiteConfig;

export const contactLinks = {
  tel: `tel:${site.contact.phone.replace(/\s+/g, '')}`,
  mailto: `mailto:${site.contact.email}`,
  whatsapp: `https://wa.me/${site.contact.whatsapp}?text=${encodeURIComponent(site.contact.whatsappMessage)}`,
  /** Where "Book a meeting" / "Take the next step" go: the booking page when set, otherwise the enquiry form. */
  booking: site.bookingUrl || '/contact/#enquiry',
};
