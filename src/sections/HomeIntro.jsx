import { Link } from 'react-router-dom';
import './HomeIntro.css';

const LINKS = [
  ['/insurance/lic', 'LIC plans'],
  ['/health-insurance/plans', 'Health & life plans'],
  ['/insurance/tata-aig', 'Tata AIG'],
  ['/insurance/hdfc-ergo', 'HDFC ERGO'],
  ['/insurance/care-health', 'Care Health'],
  ['/insurance/partners', 'All insurers'],
  ['/insurance/commercial', 'Commercial insurance'],
  ['/loans', 'Loan services'],
  ['/real-estate/projects', 'Real estate']
];

// The homepage's one steady main heading. The slider text above it changes every few seconds.
export default function HomeIntro() {
  return (
    <section className="home-intro">
      <div className="container">
        <h1 className="home-intro-title">Insurance, Loans &amp; Real Estate Advisor in Hyderabad</h1>
        <p className="home-intro-text">
          RR Insurance &amp; Financial Services helps families and businesses in Hyderabad choose insurance,
          apply for loans and find property, with one advisor to call from first question to paperwork.
        </p>
        <nav aria-label="Our services" className="home-intro-links">
          {LINKS.map(([to, label]) => <Link key={to} to={to}>{label}</Link>)}
        </nav>
      </div>
    </section>
  );
}
