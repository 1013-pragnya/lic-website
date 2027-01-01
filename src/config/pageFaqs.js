// Questions and answers for the main pages. The page text and the details given to search
// engines and AI assistants both come from here, so they always say the same thing.
// Questions for a single service are edited in the admin panel (see serviceGuides.js).
const CLAIM_HELP = 'Contact the insurer as soon as you can, using the claim details printed on your policy, and keep all bills and reports. We can help you understand which papers are being asked for. The insurer decides every claim.';

const PAGE_FAQS = {
  '/': [
    ['What does RR Financial Services do?', 'RR Financial Services is an insurance, loan and property advisory in Hyderabad, led by Shamsuddin Ratnani. We help families and businesses compare life, health, motor and commercial insurance, apply for loans, and find residential or commercial property.'],
    ['Which insurance companies do you work with?', 'We help with plans from LIC, Tata AIG, HDFC ERGO, Care Health and Star Health. Which one suits you depends on your age, health, budget and the cover you need.'],
    ['Which loans can you help me apply for?', 'Home loans, loans against property, business loans, personal loans, education loans and car loans. We do not lend money ourselves. The bank or finance company decides approval, loan amount, interest rate and charges.'],
    ['Do you help with property in Hyderabad?', 'Yes. We help with open plots, villas, apartments and commercial property in and around Hyderabad. Check the title papers and approvals of any property before you pay an advance.'],
    ['How do I get a quote?', 'Fill in the quote form on this page, call us or send a WhatsApp message. Tell us what you want to insure or finance, and we will let you know which details and documents are needed.']
  ],
  '/real-estate/projects': [
    ['What types of property can you help me find?', 'Open plots, villas, apartments and commercial property in and around Hyderabad. Tell us your budget, preferred area and purpose, and we can suggest projects to look at.'],
    ['What should I check before buying a plot or flat?', 'Check the title deed, the encumbrance certificate, the layout or building approval, and the Telangana RERA registration where it applies. Ask a property lawyer to go through the papers before you pay an advance.'],
    ['Can you help with a home loan for the property?', 'Yes. We can help you prepare your documents and apply to a bank or housing finance company. The lender checks the property papers and decides whether to approve the loan.']
  ],
  '/health-insurance/plans': [
    ['What is the difference between life and health insurance?', 'Life insurance pays your family if you die during the policy term, and some plans also build savings. Health insurance pays for hospital treatment. They cover different risks, so many families keep both.'],
    ['How do I choose a health insurance plan?', 'Compare the sum insured, waiting periods for existing conditions, room rent limits, any share of the bill you must pay, and whether hospitals near you are on the network list. The lowest premium is not always the best cover.'],
    ['Should I tell the insurer about an existing illness?', 'Yes, always. Leaving out a health condition can lead to a claim being refused. The insurer may accept it with a waiting period or a higher premium.'],
    ['What should I do if I need to make a claim?', CLAIM_HELP]
  ],
  '/insurance/lic': [
    ['What types of LIC plans are there?', 'LIC offers term plans for pure protection, endowment and money-back plans that combine cover with savings, whole life plans, pension plans and child plans. Each has its own age limits, premium terms and benefits.'],
    ['How do I choose the right LIC plan?', 'Start with the purpose: protecting your family, saving for a child, or income after retirement. Then look at how much premium you can pay comfortably every year, because stopping early usually reduces what you get back.'],
    ['What documents are needed to buy an LIC policy?', 'Usually identity and address proof, age proof, PAN, a photograph, bank details and nominee details. Income proof or a medical test may also be asked for, depending on your age and the sum assured.'],
    ['Can you help with a LIC policy I already have?', 'Yes. Share your policy details and we can explain the benefits, premium dates and nominee details, and what your options are if the policy has lapsed.']
  ],
  '/insurance/tata-aig': [
    ['What types of insurance does Tata AIG offer?', 'Tata AIG is a general insurance company. Its policies cover needs such as health, vehicles, travel, home and business rather than life insurance.'],
    ['Can I renew a policy bought somewhere else?', 'Usually yes. Share your current policy and renewal notice before the due date, and we can go through the options with you.'],
    ['What should I do if I need to make a claim?', CLAIM_HELP]
  ],
  '/insurance/hdfc-ergo': [
    ['Can you help if I already have a policy?', 'Yes. Bring your current policy and renewal notice. We can go through the cover with you and explain your options before the due date.'],
    ['What should I do if I need to make a claim?', CLAIM_HELP],
    ['Why should I give full details in the proposal form?', 'The insurer relies on those answers. Leaving out a health condition or an earlier claim can cause problems later, so ask us if you are unsure about any question.']
  ],
  '/insurance/care-health': [
    ['Who can be covered under a health insurance policy?', 'You can usually cover yourself, your spouse, children and parents, either on separate policies or together on a family floater. Age limits and medical checks depend on the plan.'],
    ['What is a family floater plan?', 'One sum insured is shared by everyone on the policy. It often costs less than separate policies, but one large claim can use up the cover for the whole family that year. Older parents are often better on their own policy.'],
    ['What does cashless treatment mean?', 'At a hospital on the insurer’s network, the insurer pays the approved bill directly to the hospital. You still pay for anything the policy does not cover. Check the current network list before a planned admission.']
  ],
  '/insurance/commercial': [
    ['What insurance does a small business need?', 'It depends on your risks. Most start with cover for premises and stock. Employers should look at workmen compensation, vehicle owners must have at least third-party motor insurance, and traders who send goods may need marine cover.'],
    ['How is a commercial insurance premium decided?', 'Insurers look at the type of business, location, value insured, number of workers and past claims. Giving correct details matters, because under-insuring can reduce a claim.'],
    ['What documents are needed for a quote?', 'Usually your business registration or GST certificate, the address of the premises, the value of what you want to insure and any previous policy. Each service page lists the details for that cover.']
  ],
  '/loans': [
    ['Does RR Financial Services lend money?', 'No. We help you compare options, prepare documents and apply to a bank or finance company. The lender decides approval, loan amount, interest rate and charges.'],
    ['What documents are needed for a loan?', 'Most lenders ask for Aadhaar and PAN, income proof such as salary slips or ITR, and recent bank statements. Loans linked to a property or vehicle also need its papers.'],
    ['What do lenders check before approving a loan?', 'Mainly your income, credit history, existing EMIs, age, and the value of any property or vehicle offered as security. Each lender has its own rules.'],
    ['Should I choose the loan with the lowest interest rate?', 'Compare the total cost, not only the rate. Look at processing fees, whether the rate is fixed or floating, prepayment charges and the repayment period.']
  ]
};

export const pageFaqs = (path) => PAGE_FAQS[path] || [];

// The admin panel stores a service's questions as text: a question on one line and its answer
// on the next, with an empty line between questions.
export const serviceFaqs = (text) => (text || '')
  .split(/\n\s*\n/)
  .map(block => block.trim().split('\n').map(line => line.trim()))
  .filter(([question, ...answer]) => question && answer.length > 0)
  .map(([question, ...answer]) => [question, answer.join(' ')]);
