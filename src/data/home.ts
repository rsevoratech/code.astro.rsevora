import { business } from './business';

/**
 * Homepage wording. Lists left empty hide their section (proof numbers, testimonials, team).
 * Services and case studies live in src/content/ (one Markdown file each).
 */

export const technologies = [
  'React',
  'Next.js',
  'Angular',
  'Vue',
  'Flutter',
  'React Native',
  'Kotlin',
  'Swift',
  'Node.js',
  'Java',
  '.NET',
  'Python',
  'Go',
  'PHP',
  'PostgreSQL',
  'MongoDB',
  'AWS',
  'Azure',
  'Google Cloud',
  'Docker',
  'Kubernetes',
  'Power BI',
  'LLMs',
  'and beyond',
];

export const technologyGroups = [
  { name: 'Front end', items: ['React · Next.js', 'Angular', 'Vue', 'Astro', 'TypeScript'] },
  { name: 'Mobile', items: ['Flutter', 'React Native', 'Kotlin', 'Swift'] },
  { name: 'Back end', items: ['Node.js', 'Java · Spring', '.NET', 'Python', 'Go', 'PHP'] },
  { name: 'Data & AI', items: ['PostgreSQL · MySQL', 'MongoDB', 'Power BI', 'Python ML', 'LLM integrations'] },
  {
    name: 'Cloud & DevOps',
    items: ['AWS · Azure · GCP', 'Cloudflare', 'Docker · Kubernetes', 'Terraform', 'GitHub Actions'],
  },
  {
    name: '…and beyond',
    items: ['Legacy systems', 'Low-code platforms', 'IoT & devices', 'Emerging tech', 'Your existing stack'],
  },
];

/** The big statement under the hero: a short headline, three beats (the last in red) and one supporting line. */
export const statement = {
  headline: 'Launch is where we start, not where we stop.',
  beats: ['Built by us.', 'Run by us.', 'Improved by us.'],
  support: 'With whatever technology it takes — while you focus on the business.',
};

export const problems = [
  {
    quote: 'We still run the business on spreadsheets and WhatsApp.',
    answer: 'We turn your processes into one simple system — orders, stock, staff and reports in one place.',
    cta: 'Automate my operations',
    service: 'enterprise-applications',
  },
  {
    quote: 'Our systems don’t talk to each other.',
    answer: 'We connect your ERP, CRM, payments and other tools so data flows automatically, without re-entry.',
    cta: 'Connect my systems',
    service: 'integrations-apis',
  },
  {
    quote: 'Our old software is slowing us down.',
    answer: 'We modernise legacy systems step by step — without stopping the business while we do it.',
    cta: 'Modernise my system',
    service: 'custom-software',
  },
  {
    quote: 'We have an app idea and need it live fast.',
    answer: 'We design and ship a first version quickly, then grow it with real user feedback.',
    cta: 'Build my product',
    service: 'web-mobile-apps',
  },
  {
    quote: 'Our cloud bills are high and outages keep happening.',
    answer: 'We review, right-size and automate your infrastructure, then monitor it for you.',
    cta: 'Fix my infrastructure',
    service: 'cloud-devops',
  },
];

export const managedHandles = [
  { title: 'Hosting & uptime', text: 'Cloud setup, scaling and 24/7 monitoring' },
  { title: 'Security & updates', text: 'Patches, upgrades and vulnerability fixes' },
  { title: 'Continuous development', text: 'New features shipped every month' },
  { title: 'Backups & recovery', text: 'Automated backups and tested restores' },
  { title: 'Helpdesk for your team', text: 'One number to call when something breaks' },
  { title: 'Cloud cost control', text: 'Right-sized infrastructure, no surprise bills' },
  { title: 'Vendors & licences', text: 'We deal with providers so you don’t have to' },
  { title: 'Reports & roadmap', text: 'A monthly report and planning call' },
];

export const youFocusOn = ['Your customers', 'Growing revenue', 'Running operations', 'The big decisions'];

export const carePlans = [
  {
    title: 'Essential care',
    for: 'For live applications that must stay up and secure.',
    price: business.plans.essential,
    includes: [
      'Hosting and 24/7 monitoring',
      'Security patches and updates',
      'Daily backups',
      `Support during ${business.supportHours || 'business hours'}`,
      'Monthly health report',
    ],
    cta: 'Choose Essential',
    featured: false,
  },
  {
    title: 'Growth',
    for: 'For products that keep evolving with your business.',
    price: business.plans.growth,
    includes: [
      'Everything in Essential',
      business.growthHours ? `${business.growthHours} hours of new development a month` : 'Monthly development hours',
      'Monthly roadmap call',
      'Performance and cost reviews',
      'Priority support',
    ],
    cta: 'Choose Growth',
    featured: true,
  },
  {
    title: 'Full IT partner',
    for: 'We act as your IT department.',
    price: 'Custom',
    includes: [
      'A dedicated team',
      'SLA-backed 24/7 support',
      'Helpdesk for your staff',
      'Vendor and licence management',
      'IT strategy and budgeting',
    ],
    cta: 'Talk to us',
    featured: false,
  },
];

export const industries = [
  { name: 'Manufacturing', text: 'ERP, production tracking, dealer portals' },
  { name: 'Retail & e-commerce', text: 'Stores, inventory, omnichannel orders' },
  { name: 'Agriculture', text: 'Farm operations, supply chains, marketplaces' },
  { name: 'Logistics', text: 'Fleet, dispatch and tracking systems' },
  { name: 'Healthcare', text: 'Clinic, lab and patient platforms' },
  { name: 'Education', text: 'Learning, admissions and campus systems' },
  { name: 'Finance & services', text: 'Portals, workflows and reporting' },
  { name: 'Real estate', text: 'Listings, CRM and property management' },
];

/** Client names shown in the "Trusted by" strip. Add real clients only. */
export const clients = ['Silver Fox', 'GoatD Farms'];

/** Proof numbers, e.g. { value: '25+', label: 'Projects delivered' }. Empty hides the strip. */
export const stats: { value: string; label: string }[] = [];

/** Real client quotes only, with permission. Empty hides the testimonials. */
export const testimonials: { quote: string; name: string; role: string }[] = [];

export const offers = [
  {
    tag: 'Talk it through',
    title: 'Consultation meeting',
    price: business.consultationPrice,
    time: '30 minutes',
    gets: ['A clear view of your options', 'A rough effort and cost range', 'Honest advice — even if it is not us'],
    cta: 'Book a meeting',
    href: 'booking',
    featured: false,
  },
  {
    tag: 'Plan it properly',
    title: 'Discovery sprint',
    price: business.sprintPrice,
    time: business.sprintLength,
    gets: [
      'Requirements and user journeys',
      'Architecture and tech-stack plan',
      'Detailed estimate and roadmap — yours to keep',
    ],
    cta: 'Start a discovery sprint',
    href: 'enquiry',
    featured: true,
  },
  {
    tag: 'Check what you have',
    title: 'Tech health audit',
    price: business.auditPrice,
    time: business.auditLength,
    gets: ['Review of your system or website', 'Security, speed and cost risks', 'A prioritised list of fixes'],
    cta: 'Request an audit',
    href: 'enquiry',
    featured: false,
  },
];

export const comparison = [
  { label: 'Cost', us: 'Fair, transparent pricing', big: 'High, with overheads', freelancer: 'Low' },
  {
    label: 'Who does the work',
    us: 'Senior engineers, hands-on',
    big: 'Often junior teams',
    freelancer: 'One person',
  },
  { label: 'Time to start', us: 'Days', big: 'Weeks to months', freelancer: 'Days' },
  {
    label: 'Range of skills',
    us: 'Design, development, cloud, data, AI',
    big: 'Full range',
    freelancer: 'Usually one skill set',
  },
  {
    label: 'Technology choice',
    us: 'Any — chosen for your needs',
    big: 'Often tied to partner vendors',
    freelancer: 'Whatever they know',
  },
  {
    label: 'After launch',
    us: 'Care plans with SLAs',
    big: 'SLAs, at a premium',
    freelancer: 'Depends on availability',
  },
  {
    label: 'Accountability',
    us: 'One team, end to end',
    big: 'Layers of account managers',
    freelancer: 'Single point of failure',
  },
];

export const steps = [
  { title: 'Discover', text: 'Workshops to map goals, users, existing systems, risks and constraints.' },
  { title: 'Architect', text: 'Solution architecture, tech-stack choice, UX design and a phased delivery plan.' },
  { title: 'Build', text: 'Agile sprints with demos every two weeks, code review and automated testing.' },
  { title: 'Deploy', text: 'Automated releases, data migration, security checks and a controlled go-live.' },
  { title: 'Run & evolve', text: 'We host, monitor and support it — and keep shipping improvements every month.' },
];

export const engagementModels = [
  {
    tag: 'Defined outcome',
    title: 'Fixed-scope projects',
    text: 'Clear scope, timeline and price, delivered in milestones you sign off.',
  },
  {
    tag: 'Ongoing capacity',
    title: 'Dedicated team',
    text: 'Engineers and a delivery lead working as an extension of your team.',
  },
  {
    tag: 'Run and improve',
    title: 'Managed services',
    text: 'We operate, monitor and improve your systems under an agreed SLA.',
  },
];

export const promises = [
  { title: 'NDA before the first call', text: 'Your idea and data stay confidential from day one.' },
  { title: 'You own all code and IP', text: 'Source code, data and accounts are handed over in full.' },
  { title: 'Milestone-based payments', text: 'Pay as working software is delivered, not up front.' },
  { title: 'A demo every two weeks', text: 'See real progress, not status reports.' },
  { title: 'A dedicated project manager', text: 'One person who knows your project, always reachable.' },
  ...(business.warrantyDays
    ? [
        {
          title: `${business.warrantyDays}-day bug-fix warranty`,
          text: 'Issues found after launch are fixed at no cost.',
        },
      ]
    : []),
];

export const reasons = [
  { title: 'No technology limits', text: 'Any language, platform or cloud — we pick what fits your needs.' },
  { title: 'Built to scale', text: 'Architecture, testing and documentation that hold up as you grow.' },
  { title: 'Security first', text: 'Secure coding, access control and privacy compliance from day one.' },
  { title: 'You own everything', text: 'Your code, data, cloud accounts and IP — handed over in full.' },
];

/** Who Rsevora is — shown in the About section. Empty hides the paragraph. */
export const aboutText = '';

/** Team members, e.g. { name: 'A. Kumar', role: 'Founder & CEO', photo: optional import }. Empty hides the team. */
export const team: { name: string; role: string }[] = [];

export const faqs = [
  {
    q: 'Can you work with the technology we already use?',
    a: 'Yes. We are not tied to any stack — we extend, integrate or modernise the systems you already have, and only recommend new tools where they clearly help.',
  },
  {
    q: 'Can you take over a system someone else built?',
    a: 'Yes. We start with a short code and infrastructure review, then stabilise, document and continue development.',
  },
  {
    q: 'How do you price projects?',
    a: 'Fixed price for well-defined scope, or a monthly rate for dedicated teams and managed services. You always get the price before any work begins.',
  },
  {
    q: 'Who owns the code and data?',
    a: 'You do. Source code, data, cloud accounts and intellectual property are handed over in full.',
  },
  {
    q: 'Can you manage software we did not build?',
    a: 'Yes. After a short review we can take over hosting, maintenance, support and further development of existing applications.',
  },
  { q: 'Do you sign NDAs?', a: 'Yes — we are happy to sign an NDA before you share details of your project.' },
  {
    q: 'What happens after launch?',
    a: 'Most clients keep us on a care plan: we host, monitor, secure and support the application, and keep developing it every month. If you prefer, we hand over fully to your team with documentation and training.',
  },
];
