// Search engine details for every public page. Used in the browser and by tools/prerender.mjs,
// which writes the same details into the page files at build time.
import { pageFaqs, serviceFaqs } from './pageFaqs';
import { SERVICE_LINES, defaultServices, serviceImage, servicePath, servicesForLine } from './serviceLines';

export const SITE_URL = 'https://rrfs.in';
export const BUSINESS_NAME = 'RR Financial Services';
const SHARE_IMAGE = '/share-image.jpg';

// The wording the site was launched with. If the admin has written something else in
// Settings, that is used for the homepage instead of the text below.
const LAUNCH_TITLE = 'Shamsuddin Ratnani | Authorized LIC Insurance & Real Estate Consultant';
const LAUNCH_DESCRIPTION = 'Secure your family\'s future and grow your wealth with Shamsuddin Ratnani, authorized senior LIC insurance advisor.';

const PAGES = {
  '/': {
    title: 'RR Financial Services | Insurance & Loans in Hyderabad',
    description: 'RR Financial Services, Hyderabad: life, health, motor and commercial insurance, loan assistance and property advice from Shamsuddin Ratnani.'
  },
  '/real-estate/projects': {
    name: 'Real Estate',
    title: 'Real Estate Projects in Hyderabad | Plots & Villas | RRFS',
    description: 'See villas, open plots, apartments and commercial property in and around Hyderabad, with location, price and project details. Ask us to arrange a visit.'
  },
  '/health-insurance/plans': {
    name: 'Health & Life Plans',
    title: 'Health & Life Insurance Plans in Hyderabad | RRFS',
    description: 'Compare health and life insurance plans from LIC, Tata AIG, HDFC ERGO, Care Health and other insurers, with local help choosing cover in Hyderabad.'
  },
  '/insurance/lic': {
    name: 'LIC Insurance',
    title: 'LIC Plans & LIC Advisor in Hyderabad | RRFS',
    description: 'LIC term, savings, pension and child plans explained by Shamsuddin Ratnani, authorised LIC advisor in Hyderabad. Compare benefits and request a quote.'
  },
  '/insurance/tata-aig': {
    name: 'Tata AIG Insurance',
    title: 'Tata AIG Insurance Plans in Hyderabad | RRFS',
    description: 'Tata AIG health, motor, travel and general insurance plans, with help comparing cover, applying and renewing in Hyderabad.'
  },
  '/insurance/hdfc-ergo': {
    name: 'HDFC ERGO Insurance',
    title: 'HDFC ERGO Insurance Plans in Hyderabad | RRFS',
    description: 'HDFC ERGO health and general insurance, with local guidance in Hyderabad on choosing cover, documents and claims.'
  },
  '/insurance/care-health': {
    name: 'Care Health Insurance',
    title: 'Care Health Insurance Plans in Hyderabad | RRFS',
    description: 'Care Health insurance for individuals, families and senior citizens. Compare plans and get help applying from an advisor in Hyderabad.'
  },
  '/insurance/partners': {
    name: 'Insurance Partners',
    title: 'Our Insurance Partners in Hyderabad | RRFS',
    description: 'The insurance companies we work with, including LIC, Tata AIG, HDFC ERGO, Care Health and Star Health. See plans from each insurer.'
  },
  '/insurance/commercial': {
    name: 'Commercial Insurance',
    title: 'Commercial Insurance in Hyderabad | RRFS',
    description: 'Business, motor, workmen compensation, marine, fire and smart home insurance in Hyderabad, with help choosing a policy and making a claim.'
  },
  '/loans': {
    name: 'Loan Services',
    title: 'Loan Services in Hyderabad | Home, Business & More | RRFS',
    description: 'Help applying for home, property, business, personal, education and car loans in Hyderabad. Compare options and prepare the right documents.'
  }
};

export const publicPaths = (config) => [
  ...Object.keys(PAGES),
  ...['commercial', 'loans'].flatMap(line => servicesForLine(config?.services, line).map(servicePath))
];

const shorten = (text, max = 158) => {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  return clean.length <= max ? clean : clean.slice(0, max - 1).replace(/\s+\S*$/, '') + '…';
};

// For services whose own description is too long for a search result. Used only while that
// description is still the built-in one, so wording changed in the admin panel always wins.
const SHORT_DESCRIPTIONS = {
  'business-insurance': 'Business insurance in Hyderabad for shops, offices and factories: premises, stock and public liability together under one package policy.',
  'motor-insurance': 'Motor insurance in Hyderabad for cars, commercial vehicles and fleets, covering accidents, theft and damage, with help choosing a policy.',
  'loan-against-property': 'Loan against property in Hyderabad: raise funds by mortgaging a house, shop or commercial property you own and continue to use.'
};

const serviceDescription = (service) => {
  const short = SHORT_DESCRIPTIONS[service.id];
  const builtIn = defaultServices.find(s => s.id === service.id)?.description;
  return short && service.description === builtIn
    ? short
    : shorten(`${service.title} in Hyderabad. ${service.description}`);
};

const serviceTitle = (service, line) => {
  const full = `${service.title} in Hyderabad | ${line.label} | RRFS`;
  return full.length <= 60 ? full : `${service.title} in Hyderabad | RRFS`;
};

const fullUrl = (path) => /^https?:/.test(path) ? path : SITE_URL + path;

// "Chirag Ali Lane, Abids, Hyderabad, Telangana 500001" -> the parts search engines expect
const postalAddress = (text) => {
  const postalCode = text?.match(/\b\d{6}\b/)?.[0];
  const street = text?.split(/,\s*Hyderabad\b/i)[0].trim();
  return postalCode && street && street !== text.trim() && {
    '@type': 'PostalAddress', streetAddress: street, addressLocality: 'Hyderabad', addressRegion: 'Telangana', postalCode, addressCountry: 'IN'
  };
};

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

const clock = (hour, minutes, half) =>
  `${String(Number(hour) % 12 + (/pm/i.test(half) ? 12 : 0)).padStart(2, '0')}:${minutes || '00'}`;

// Reads "Mon - Sun: 10:00 AM - 8:00 PM". Any other wording is left out rather than guessed.
const openingHours = (text) => {
  const time = '(\\d{1,2})(?::(\\d{2}))?\\s*(am|pm)';
  const match = text?.trim().match(new RegExp(`^([a-z]{3})[a-z]*\\s*[-–]\\s*([a-z]{3})[a-z]*\\s*:?\\s*${time}\\s*[-–]\\s*${time}$`, 'i'));
  if (!match) return undefined;
  const [first, last] = [match[1], match[2]].map(day => DAYS.findIndex(name => name.slice(0, 3).toLowerCase() === day.toLowerCase()));
  if (first < 0 || last < first) return undefined;
  return {
    '@type': 'OpeningHoursSpecification',
    dayOfWeek: DAYS.slice(first, last + 1),
    opens: clock(...match.slice(3, 6)),
    closes: clock(...match.slice(6, 9))
  };
};

const AREA_SERVED = ['Hyderabad', 'Secunderabad'].map(name => ({ '@type': 'City', name }));

// The address and hours come from Contact Info in the admin panel. Keep them the same as on
// the Google Business Profile.
const organization = (config) => ({
  '@type': 'InsuranceAgency',
  '@id': `${SITE_URL}/#business`,
  name: BUSINESS_NAME,
  alternateName: 'RRFS',
  description: PAGES['/'].description,
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo.png`,
  image: SITE_URL + SHARE_IMAGE,
  email: config?.contact?.email,
  telephone: config?.contact?.phoneSecondary || config?.contact?.phone,
  address: postalAddress(config?.contact?.address) || undefined,
  openingHoursSpecification: openingHours(config?.contact?.workingHours),
  areaServed: AREA_SERVED,
  ...(config?.name && { employee: { '@type': 'Person', name: config.name, ...(config.title && { jobTitle: config.title }) } }),
  // Without the "shared from" tracking that social apps add to copied links
  sameAs: Object.values(config?.contact?.social || {}).filter(link => /^https:\/\//.test(link)).map(link => link.split('?')[0])
});

const faqPage = (faqs) => faqs.length === 0 ? [] : [{
  '@type': 'FAQPage',
  mainEntity: faqs.map(([question, answer]) => ({
    '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer }
  }))
}];

const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map(([name, path], index) => ({
    '@type': 'ListItem', position: index + 1, name, item: SITE_URL + path
  }))
});

const notFound = {
  title: 'Page not found | RRFS',
  description: 'This page does not exist.',
  noindex: true
};

export const seoFor = (rawPath, config) => {
  const path = rawPath.replace(/\/+$/, '') || '/';
  if (/^\/(admin|login)(\/|$)/.test(path)) return { ...notFound, title: 'Admin | RRFS', description: '' };

  const base = { url: SITE_URL + path, image: SITE_URL + SHARE_IMAGE };
  const page = PAGES[path];

  if (path === '/') {
    const { seoTitle, seoDescription } = config?.settings || {};
    return {
      ...base,
      title: seoTitle && seoTitle !== LAUNCH_TITLE ? seoTitle : page.title,
      description: seoDescription && seoDescription !== LAUNCH_DESCRIPTION ? seoDescription : page.description,
      graph: [
        organization(config),
        { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, url: `${SITE_URL}/`, name: BUSINESS_NAME, publisher: { '@id': `${SITE_URL}/#business` } },
        ...faqPage(pageFaqs(path))
      ]
    };
  }

  if (page) {
    const line = Object.values(SERVICE_LINES).find(l => l.path === path);
    const graph = [organization(config), breadcrumbs([['Home', '/'], [page.name, path]]), ...faqPage(pageFaqs(path))];
    if (line) {
      graph.push({
        '@type': 'ItemList',
        name: page.name,
        itemListElement: servicesForLine(config?.services, line.id).map((service, index) => ({
          '@type': 'ListItem', position: index + 1, name: service.title, url: SITE_URL + servicePath(service)
        }))
      });
    }
    return { ...base, title: page.title, description: page.description, graph };
  }

  const service = (config?.services || []).find(s => !s.hidden && SERVICE_LINES[s.line] && servicePath(s) === path);
  if (!service) return notFound;

  const line = SERVICE_LINES[service.line];
  const image = serviceImage(service, config?.media);
  return {
    ...base,
    title: serviceTitle(service, line),
    description: serviceDescription(service),
    image: image && !image.startsWith('data:') ? fullUrl(image) : base.image,
    graph: [
      organization(config),
      breadcrumbs([['Home', '/'], [line.label, line.path], [service.title, path]]),
      {
        '@type': 'Service',
        name: service.title,
        serviceType: service.title,
        description: service.description,
        url: SITE_URL + path,
        areaServed: AREA_SERVED,
        provider: { '@id': `${SITE_URL}/#business` }
      },
      ...faqPage(serviceFaqs(service.faqs))
    ]
  };
};

// llms.txt: a plain summary of the business and its pages for AI assistants
export const aiSummary = (config) => {
  const business = organization(config);
  const link = (path) => {
    const seo = seoFor(path, config);
    return `- [${seo.title.split(' | ')[0]}](${seo.url}): ${seo.description}`;
  };
  const services = ['commercial', 'loans'].flatMap(line => servicesForLine(config?.services, line).map(servicePath));
  return [
    `# ${BUSINESS_NAME}`,
    `> ${business.description}`,
    [
      `- Also known as: ${business.alternateName}`,
      config?.name && `- Advisor: ${config.name}`,
      config?.contact?.address && `- Office: ${config.contact.address}`,
      config?.contact?.workingHours && `- Hours: ${config.contact.workingHours}`,
      '- Area served: Hyderabad and Secunderabad, Telangana, India',
      business.telephone && `- Phone: ${business.telephone}`,
      business.email && `- Email: ${business.email}`,
      '- RR Financial Services helps with loan applications and does not lend money itself. Lenders decide approval, rates and charges. Insurers decide cover, premium and claims.'
    ].filter(Boolean).join('\n'),
    `## Main pages\n\n${Object.keys(PAGES).map(link).join('\n')}`,
    services.length > 0 && `## Services\n\n${services.map(link).join('\n')}`,
    `## Common questions\n\n${pageFaqs('/').map(([question, answer]) => `### ${question}\n\n${answer}`).join('\n\n')}`
  ].filter(Boolean).join('\n\n') + '\n';
};

export const structuredData = (seo) =>
  JSON.stringify({ '@context': 'https://schema.org', '@graph': seo.graph }).replace(/</g, '\\u003c');

// [tag, attributes] for everything except the title and the structured data
export const headTags = (seo) => [
  ['meta', { name: 'description', content: seo.description }],
  ['meta', { name: 'robots', content: seo.noindex ? 'noindex' : 'index, follow, max-image-preview:large' }],
  ...(seo.noindex ? [] : [
    ['link', { rel: 'canonical', href: seo.url }],
    ['meta', { property: 'og:type', content: 'website' }],
    ['meta', { property: 'og:site_name', content: BUSINESS_NAME }],
    ['meta', { property: 'og:locale', content: 'en_IN' }],
    ['meta', { property: 'og:title', content: seo.title }],
    ['meta', { property: 'og:description', content: seo.description }],
    ['meta', { property: 'og:url', content: seo.url }],
    ['meta', { property: 'og:image', content: seo.image }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }]
  ])
];
