/**
 * Phone field rule: 10–15 digits, with optional leading +, spaces, brackets and dashes.
 * Escapes inside [] are required: browsers compile `pattern` with the `v` flag.
 */
export const phonePattern = String.raw`\+?[\s\(\)\-]*(?:[0-9][\s\(\)\-]*){10,15}`;

/**
 * "What are you looking for?" options. The `id` can be pre-selected from a link: /contact/?interest=audit#enquiry.
 * Values are sent as-is to the lead sheet.
 */
export const interests = [
  { id: 'consultation', label: 'A consultation meeting' },
  { id: 'sprint', label: 'A discovery sprint' },
  { id: 'audit', label: 'A tech health audit' },
  { id: 'project', label: 'A new project' },
  { id: 'care', label: 'A care plan for an existing application' },
  { id: 'team', label: 'A dedicated team' },
  { id: 'other', label: 'Something else' },
] as const;

export type InterestId = (typeof interests)[number]['id'];

/** Optional budget ranges. Leave the list empty to hide the field. */
export const budgets = ['Under ₹ 2 lakh', '₹ 2–10 lakh', '₹ 10–50 lakh', 'Over ₹ 50 lakh', 'Not sure yet'];

/** Optional timeline choices. */
export const timelines = ['As soon as possible', 'Within 3 months', '3–6 months', 'Just exploring'];

/** Short "what happens next" steps shown beside the enquiry form. */
export const nextSteps = [
  'We read your message and reply within one working day.',
  'A short call to understand your goals, systems and constraints.',
  'You receive a clear proposal: approach, timeline and price.',
];
