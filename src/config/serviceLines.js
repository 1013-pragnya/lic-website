import { serviceGuides } from './serviceGuides';

// Commercial insurance and loan services.
// These are the built-in defaults. Once an admin edits them, the saved copy
// (settings table, key "service_lines") is used instead.

export const SERVICE_LINES = {
  commercial: {
    id: 'commercial',
    sectionId: 'commercial-insurance',
    path: '/insurance/commercial',
    label: 'Commercial Insurance',
    subtitle: 'Protect Your Business',
    heading: 'COMMERCIAL INSURANCE',
    intro: 'Cover for your premises, stock, vehicles, goods in transit and employees, with help choosing the policy and making a claim.',
    detailsHeading: 'What it can cover',
    eligibilityHeading: 'Who can apply',
    enquireLabel: 'Get a Quote',
    note: 'Insurance is the subject matter of solicitation. Cover, exclusions and premium depend on the insurer and the policy you choose. Please read the policy wording before buying.'
  },
  loans: {
    id: 'loans',
    sectionId: 'loan-services',
    path: '/loans',
    label: 'Loan Services',
    subtitle: 'Finance Made Simple',
    heading: 'LOAN SERVICES',
    intro: 'Help comparing loan options, preparing your documents and applying to a suitable bank or finance company.',
    detailsHeading: 'What we help with',
    eligibilityHeading: 'Eligibility',
    enquireLabel: 'Apply Now',
    note: 'We assist with loan applications and do not lend money ourselves. Approval, loan amount, interest rate and charges are decided by the bank or finance company.'
  }
};

export const defaultServices = [
  {
    id: 'business-insurance',
    line: 'commercial',
    title: 'Business Insurance',
    image: '/assets/services/business-insurance.webp',
    icon: 'Briefcase',
    tagline: 'One package for your shop, office or factory',
    description: 'Bring the main risks your business faces, such as damage to premises, theft of stock and claims from the public, together under one package policy.',
    benefits: [
      'Building, furniture, fittings and equipment',
      'Stock and raw materials',
      'Burglary and money in transit',
      'Public liability claims from third parties'
    ],
    idealFor: 'Shops, offices, clinics, restaurants, warehouses and small manufacturers',
    eligibility: [
      'Registered businesses, shops and professional practices',
      'Owned or rented premises',
      'The insurer may inspect the premises before issuing cover'
    ],
    documents: ['Business registration or GST certificate', 'Address and details of the premises', 'Value of building, stock and equipment', 'Previous policy, if any'],
    hidden: false
  },
  {
    id: 'motor-insurance',
    line: 'commercial',
    title: 'Motor Insurance',
    image: '/assets/services/motor-insurance.webp',
    icon: 'Truck',
    tagline: 'Cover for commercial vehicles, cars and fleets',
    description: 'Keep your vehicles legally insured and protected against accidents, theft and damage, from a single car to a full commercial fleet.',
    benefits: [
      'Third-party liability, which is required by law',
      'Damage to your own vehicle',
      'Theft and fire',
      'Optional add-ons such as zero depreciation'
    ],
    idealFor: 'Goods carriers, taxis, school and staff buses, company cars and two-wheelers',
    eligibility: [
      'Any vehicle with a valid registration certificate',
      'Private or commercial use, declared correctly',
      'An inspection may be needed if the earlier policy has lapsed'
    ],
    documents: ['Vehicle registration certificate (RC)', 'Previous policy or renewal notice', 'Owner KYC documents', 'Permit and fitness certificate for commercial vehicles'],
    hidden: false
  },
  {
    id: 'workmen-compensation',
    line: 'commercial',
    title: 'Workmen Compensation',
    image: '/assets/services/workmen-compensation.webp',
    icon: 'HardHat',
    tagline: 'Protect your workers and your business',
    description: 'Helps you meet your legal responsibility as an employer when a worker is injured, disabled or dies because of their work.',
    benefits: [
      'Accidental death and disability at work',
      'Occupational diseases, as defined by law',
      'Legal costs, as per policy terms',
      'Optional cover for medical expenses'
    ],
    idealFor: 'Builders, contractors, factories, workshops and any business with employees or site labour',
    eligibility: [
      'Employers with permanent, contract or casual workers',
      'Contractors who need cover for a specific site or work order',
      'Wages and type of work must be declared correctly'
    ],
    documents: ['Business registration or GST certificate', 'Number of workers and type of work', 'Total wages by job category', 'Work order or site details, if applicable'],
    hidden: false
  },
  {
    id: 'marine-insurance',
    line: 'commercial',
    title: 'Marine Insurance',
    image: '/assets/services/marine-insurance.webp',
    icon: 'Ship',
    tagline: 'Goods protected from dispatch to delivery',
    description: 'Covers goods against loss or damage while they travel by sea, air, road or rail, for a single shipment or for the whole year.',
    benefits: [
      'Import and export shipments',
      'Transport within India by road or rail',
      'Damage during loading and unloading',
      'Single-trip or annual open policies'
    ],
    idealFor: 'Importers, exporters, manufacturers, traders and transporters',
    eligibility: [
      'Importers, exporters, manufacturers, traders and transporters',
      'Anyone with a financial interest in the goods',
      'Cover should be arranged before the goods are dispatched'
    ],
    documents: ['Invoice and packing list', 'Lorry receipt, bill of lading or airway bill', 'Type of goods and packing', 'Route and value of the shipment'],
    hidden: false
  },
  {
    id: 'fire-insurance',
    line: 'commercial',
    title: 'Fire Insurance',
    image: '/assets/services/fire-insurance.webp',
    icon: 'Flame',
    tagline: 'Rebuild and restart after a fire',
    description: 'Covers your building, machinery and stock against fire and related perils, so one incident does not close your business.',
    benefits: [
      'Fire, lightning and explosion',
      'Storm, flood and other listed perils',
      'Building, machinery and stock',
      'Optional loss of profit cover'
    ],
    idealFor: 'Factories, godowns, shops, offices and commercial buildings',
    eligibility: [
      'Owners and tenants of commercial property',
      'Businesses that own the stock or machinery to be insured',
      'The insurer may ask about construction and fire safety'
    ],
    documents: ['Address and construction details', 'Value of building, machinery and stock', 'Fire safety arrangements in place', 'Previous policy, if any'],
    hidden: false
  },
  {
    id: 'smart-home-insurance',
    line: 'commercial',
    title: 'Smart Home Insurance',
    image: '/assets/services/smart-home-insurance.webp',
    icon: 'House',
    tagline: 'Your home and everything in it',
    description: 'Protects your home structure, belongings, appliances and connected devices against fire, natural disasters and burglary.',
    benefits: [
      'Home structure',
      'Furniture, appliances and valuables',
      'Smart devices and electronics',
      'Burglary and theft'
    ],
    idealFor: 'Flat and house owners, landlords and tenants',
    eligibility: [
      'Home owners can cover the structure and contents',
      'Tenants can usually cover their own belongings',
      'Property type, age and condition may affect acceptance'
    ],
    documents: ['Property address and built-up area', 'Ownership or rental proof', 'Estimated value of contents', 'List of valuables and electronics to cover'],
    hidden: false
  },
  {
    id: 'home-loan',
    line: 'loans',
    title: 'Home Loan',
    image: '/assets/services/home-loan.webp',
    icon: 'House',
    tagline: 'Buy, build or renovate your home',
    description: 'Finance to buy a flat or house, build on your own plot, or renovate and extend the home you already have.',
    benefits: [
      'Purchase of new or resale homes',
      'Construction on your own plot',
      'Renovation and extension',
      'Transfer of an existing home loan'
    ],
    idealFor: 'Salaried and self-employed home buyers',
    eligibility: [
      'Salaried and self-employed applicants with regular income',
      'Property with clear title and required approvals',
      'Age, income and credit history criteria vary by lender'
    ],
    documents: ['KYC documents (Aadhaar and PAN)', 'Income proof: salary slips or ITR', 'Recent bank statements', 'Property documents'],
    hidden: false
  },
  {
    id: 'loan-against-property',
    line: 'loans',
    title: 'Loan Against Property',
    image: '/assets/services/loan-against-property.webp',
    icon: 'Building2',
    tagline: 'Use your property to raise funds',
    description: 'Raise funds for business or personal needs by mortgaging a house, shop or commercial property you own, while you continue to use it.',
    benefits: [
      'Residential or commercial property considered',
      'Funds for business, education or medical needs',
      'Longer repayment period than most unsecured loans',
      'Guidance on property papers'
    ],
    idealFor: 'Property owners who need a larger amount over a longer period',
    eligibility: [
      'Owners of residential or commercial property with clear title',
      'Regular income to support repayment',
      'All co-owners usually need to join the application',
      'Loan amount depends on the lender’s property valuation'
    ],
    documents: ['KYC documents (Aadhaar and PAN)', 'Title deed and property papers', 'Income proof: salary slips or ITR', 'Recent bank statements'],
    hidden: false
  },
  {
    id: 'business-loan',
    line: 'loans',
    title: 'Business Loan',
    image: '/assets/services/business-loan.webp',
    icon: 'Briefcase',
    tagline: 'Funds to run and grow your business',
    description: 'Finance for working capital, stock, equipment or expansion, matched to your business turnover and repayment capacity.',
    benefits: [
      'Working capital and stock purchase',
      'Machinery and equipment',
      'New branch or expansion',
      'Secured and unsecured options'
    ],
    idealFor: 'Traders, manufacturers, professionals and service businesses',
    eligibility: [
      'Proprietors, partnerships, companies and professionals',
      'Business history and turnover as required by the lender',
      'Credit history of the business and its owners is checked'
    ],
    documents: ['KYC of the business and its owners', 'GST registration and returns', 'ITR and financial statements', 'Business bank statements'],
    hidden: false
  },
  {
    id: 'personal-loan',
    line: 'loans',
    title: 'Personal Loan',
    image: '/assets/services/personal-loan.webp',
    icon: 'Wallet',
    tagline: 'For weddings, medical needs and more',
    description: 'A loan for planned or urgent personal expenses, usually repaid in monthly instalments and without pledging property.',
    benefits: [
      'Usually no collateral needed',
      'Weddings, travel and medical expenses',
      'Combining smaller debts into one',
      'Repayment in monthly instalments'
    ],
    idealFor: 'Salaried employees and self-employed professionals with regular income',
    eligibility: [
      'Salaried or self-employed applicants with regular income',
      'Minimum age and income vary by lender',
      'Credit history and existing EMIs are considered'
    ],
    documents: ['KYC documents (Aadhaar and PAN)', 'Recent salary slips or ITR', 'Recent bank statements', 'Employment or business proof'],
    hidden: false
  },
  {
    id: 'education-loan',
    line: 'loans',
    title: 'Education Loan',
    image: '/assets/services/education-loan.webp',
    icon: 'GraduationCap',
    tagline: 'Higher studies in India or abroad',
    description: 'Finance for tuition fees, living costs and other study expenses, with repayment usually starting after the course ends.',
    benefits: [
      'Studies in India and abroad',
      'Tuition, hostel and exam fees',
      'Travel, books and laptop costs',
      'Guidance on co-applicant and security needs'
    ],
    idealFor: 'Students with a confirmed admission, applying with a parent or guardian',
    eligibility: [
      'Students with confirmed admission to a recognised course',
      'A parent or guardian usually applies jointly',
      'Security may be needed, depending on the loan amount and lender'
    ],
    documents: ['Admission letter and fee structure', 'Academic mark sheets', 'KYC of the student and co-applicant', 'Income proof of the co-applicant'],
    hidden: false
  },
  {
    id: 'car-loan',
    line: 'loans',
    title: 'Car Loan',
    image: '/assets/services/car-loan.webp',
    icon: 'Car',
    tagline: 'Drive home your new or used car',
    description: 'Finance for a new or pre-owned car, with help on documents. We can arrange your motor insurance at the same time.',
    benefits: [
      'New and pre-owned cars',
      'Personal and business use',
      'Choice of repayment period',
      'Motor insurance arranged together'
    ],
    idealFor: 'Salaried and self-employed car buyers',
    eligibility: [
      'Salaried and self-employed applicants with regular income',
      'Age, income and credit history criteria vary by lender',
      'For used cars, the lender checks the car’s age and condition'
    ],
    documents: ['KYC documents (Aadhaar and PAN)', 'Income proof: salary slips or ITR', 'Recent bank statements', 'Car quotation, or RC for a used car'],
    hidden: false
  }
];

// Adds the longer page text to services that do not have their own yet, including
// lists saved by an admin before this text existed
export const withGuides = (services) =>
  services.map(s => ({ ...serviceGuides[s.id], ...s }));

export const servicesForLine = (services, line) =>
  (services || []).filter(s => s.line === line && !s.hidden);

// The photo for a service: a Media Library image if the admin chose one, else its own image path
export const serviceImage = (service, media) =>
  (service.imageId && (media || []).find(m => m.id === service.imageId)?.file_url) || service.image || '';

export const servicePath = (service) =>
  `${SERVICE_LINES[service.line].path}/${service.id}`;

// Page address for a new service, e.g. "Cyber Insurance" -> "cyber-insurance"
export const makeServiceId = (title, services) => {
  const base = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'service';
  const taken = new Set((services || []).map(s => s.id));
  let id = base;
  for (let n = 2; taken.has(id); n++) id = `${base}-${n}`;
  return id;
};
