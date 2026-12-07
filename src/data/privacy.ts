import { site } from './site';

/**
 * Privacy settings used by the privacy notice, the consent text on every form and the lead handler.
 * Aligned with the Digital Personal Data Protection Act, 2023 and DPDP Rules, 2025.
 *
 * When the notice text changes, bump `noticeVersion` — it is stored with every consent record.
 */
export const privacy = {
  noticeVersion: '2026-12-07',
  lastUpdated: '7 December 2026',

  /** Enquiries are deleted this many months after they are received, unless the person becomes a client. */
  retentionMonths: 12,

  /** We aim to answer requests within this many days; the DPDP Rules allow at most 90. */
  responseTargetDays: 30,
  responseMaxDays: 90,

  /** Person who answers questions about personal data (DPDP Rules, rule 9). */
  contact: {
    name: `${site.name} Privacy Contact`,
    email: site.contact.email,
    phone: site.contact.phone,
  },
} as const;

/** Itemised description of the personal data we collect and why (DPDP Rules, rule 3(b)). */
export const dataItems = [
  { item: 'Name', purpose: 'To know who we are speaking to.' },
  { item: 'Phone / WhatsApp number', purpose: 'To call or message you about your enquiry.' },
  { item: 'Email address', purpose: 'To send you a proposal and reply in writing.' },
  { item: 'Company / organisation', purpose: 'To understand your business and prepare relevant advice.' },
  {
    item: 'Requirement details (service, budget, timeline, message)',
    purpose: 'To understand your needs and prepare an accurate proposal.',
  },
];

/** Requests a person can make about their data (DPDP Act, sections 6(4) and 11–14). */
export const privacyRequestTypes = [
  'Withdraw my consent',
  'Access my data',
  'Correct or update my data',
  'Erase my data',
  'Nominate someone to act for me',
  'Raise a grievance',
];
