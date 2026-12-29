import { useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, FileText, UserCheck, MessageSquare, Phone, Shield } from 'lucide-react';
import { useConfig } from '../config/AppContext';
import { SERVICE_LINES, serviceImage, servicePath, servicesForLine } from '../config/serviceLines';
import { serviceIcons } from '../components/serviceIcons';
import ServiceCard from '../components/ServiceCard';
import Button from '../components/Button';
import NotFound from './NotFound';
import './PremiumPartnerPage.css';
import '../components/Services.css';

const splitBlocks = (text) => (text || '').split(/\n\s*\n/).map(block => block.trim()).filter(Boolean);

function ServiceHero({ backTo, backLabel, badge, title, text, image, children }) {
  return (
    <header className="service-hero">
      <div className="container">
        <Link to={backTo} className="back-btn service-back"><ArrowLeft size={16} /> {backLabel}</Link>
        <div className={image ? 'service-hero-grid' : undefined}>
          <div>
            <span className="partner-badge">{badge}</span>
            <h1 className="partner-hero-title">{title}</h1>
            <p className="partner-hero-subtitle">{text}</p>
            {children}
          </div>
          {image && <img className="service-hero-image" src={image} alt={title} width="1200" height="675" fetchPriority="high" />}
        </div>
      </div>
    </header>
  );
}

// All services in one line, e.g. /insurance/commercial
export function ServiceLinePage({ line }) {
  const { agentConfig } = useConfig();
  const info = SERVICE_LINES[line];
  const services = servicesForLine(agentConfig?.services, line);
  useEffect(() => { window.scrollTo(0, 0); }, []);

  return (
    <main className="premium-partner-page">
      <ServiceHero backTo="/" backLabel="Back to Home" badge={info.subtitle} title={info.label} text={info.intro} />
      <div className="container service-page-body">
        {services.length > 0 ? (
          <div className="service-grid">
            <h2 className="sr-only">{info.label} we help with</h2>
            {services.map((service) => <ServiceCard key={service.id} service={service} />)}
          </div>
        ) : (
          <p className="service-line-intro">Please contact us for details of our {info.label.toLowerCase()}.</p>
        )}
        <p className="service-note">{info.note}</p>
      </div>
    </main>
  );
}

function ServiceDetails({ service, info }) {
  const { agentConfig } = useConfig();
  const navigate = useNavigate();
  const Icon = serviceIcons[service.icon] || Shield;
  useEffect(() => { window.scrollTo(0, 0); }, []);

  const overview = splitBlocks(service.overview);
  const faqs = splitBlocks(service.faqs).map(block => block.split('\n').map(line => line.trim()));
  const others = servicesForLine(agentConfig?.services, service.line).filter(s => s.id !== service.id);

  const phone = agentConfig?.contact?.phone || '';
  const whatsapp = (agentConfig?.contact?.whatsapp || '').replace(/\D/g, '');
  const firstName = agentConfig?.name?.split(' ')[0] || 'Advisor';
  const message = encodeURIComponent(`Hi ${firstName}, I'm interested in ${service.title}. Please share the details.`);

  return (
    <main className="premium-partner-page">
      <ServiceHero
        backTo={info.path}
        backLabel={`All ${info.label}`}
        badge={<><Icon size={14} /> {info.label}</>}
        title={service.title}
        text={service.description}
        image={serviceImage(service, agentConfig?.media)}
      >
        <div className="service-actions">
          <Button variant="primary" onClick={() => navigate(`/?service=${encodeURIComponent(service.id)}#quote`)}>
            {info.enquireLabel}
          </Button>
          <a className="btn btn-secondary" href={`https://wa.me/${whatsapp}?text=${message}`} target="_blank" rel="noreferrer">
            <span className="btn-content"><MessageSquare size={18} /> WhatsApp</span>
          </a>
          <a className="btn btn-secondary" href={`tel:${phone.replace(/\s/g, '')}`}>
            <span className="btn-content"><Phone size={18} /> Call Now</span>
          </a>
        </div>
      </ServiceHero>

      <div className="container service-page-body">
        {overview.length > 0 && (
          <section className="service-overview">
            <h2>About {service.title.toLowerCase()} in Hyderabad</h2>
            {overview.map((text) => <p key={text}>{text}</p>)}
          </section>
        )}
        <div className="service-detail-grid">
          {service.benefits?.length > 0 && (
            <section className="glass-panel service-detail-panel">
              <h2>{info.detailsHeading}</h2>
              <ul className="service-list">
                {service.benefits.map((item) => (
                  <li key={item}><Check size={18} aria-hidden="true" /><span>{item}</span></li>
                ))}
              </ul>
            </section>
          )}
          {service.documents?.length > 0 && (
            <section className="glass-panel service-detail-panel">
              <h2>Documents usually needed</h2>
              <ul className="service-list">
                {service.documents.map((item) => (
                  <li key={item}><FileText size={18} aria-hidden="true" /><span>{item}</span></li>
                ))}
              </ul>
            </section>
          )}
          {service.eligibility?.length > 0 && (
            <section className="glass-panel service-detail-panel">
              <h2>{info.eligibilityHeading}</h2>
              <ul className="service-list">
                {service.eligibility.map((item) => (
                  <li key={item}><UserCheck size={18} aria-hidden="true" /><span>{item}</span></li>
                ))}
              </ul>
            </section>
          )}
          {service.idealFor && (
            <section className="glass-panel service-detail-panel">
              <h2>Best suited to</h2>
              <p>{service.idealFor}</p>
            </section>
          )}
        </div>
        {faqs.length > 0 && (
          <section className="service-faqs">
            <h2>Common questions</h2>
            {faqs.map(([question, ...answer]) => (
              <div key={question}>
                <h3>{question}</h3>
                <p>{answer.join(' ')}</p>
              </div>
            ))}
          </section>
        )}
        {others.length > 0 && (
          <nav className="service-others" aria-label={`Other ${info.label.toLowerCase()}`}>
            <h2>Other {info.label.toLowerCase()}</h2>
            {others.map((other) => <Link key={other.id} to={servicePath(other)}>{other.title}</Link>)}
          </nav>
        )}
        <p className="service-note">{info.note}</p>
      </div>
    </main>
  );
}

// One service, e.g. /loans/home-loan
export function ServiceDetailPage({ line }) {
  const { agentConfig } = useConfig();
  const { serviceId } = useParams();
  const info = SERVICE_LINES[line];
  const service = servicesForLine(agentConfig?.services, line).find((s) => s.id === serviceId);

  if (!service) return <NotFound />;
  return <ServiceDetails key={service.id} service={service} info={info} />;
}
