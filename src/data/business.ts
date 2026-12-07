/**
 * Commercial decisions shown on the site. Each value switches its element on:
 * while a value is empty ('' or 0), the element that depends on it is hidden or shows a neutral fallback,
 * so the site never displays a placeholder.
 */
export const business = {
  /** Price label for the consultation meeting, e.g. 'Free'. Empty: no price shown. */
  consultationPrice: '',
  /** Price label for the tech health audit, e.g. 'Free'. Empty: no price shown. */
  auditPrice: '',
  /** Discovery sprint, e.g. '₹ 49,000' and '2 weeks'. Empty: not shown. */
  sprintPrice: '',
  sprintLength: '',
  /** Audit turnaround, e.g. '5 working days'. */
  auditLength: '',
  /** "Full projects typically start from …", e.g. '₹ 2,00,000'. Empty hides the sentence. */
  projectsFrom: '',
  /** Free bug-fix period after launch, in days. 0 hides that promise. */
  warrantyDays: 0,
  /** Care plan prices, e.g. '₹ 15,000 / month'. Empty shows "Pricing on request". */
  plans: {
    essential: '',
    growth: '',
  },
  /** Development hours included in the Growth plan each month, e.g. 20. 0 shows "Monthly development hours". */
  growthHours: 0,
  /** Support hours for the Essential plan, e.g. 'Mon–Sat, 9 am–7 pm IST'. Empty shows "business hours". */
  supportHours: '',
} as const;
