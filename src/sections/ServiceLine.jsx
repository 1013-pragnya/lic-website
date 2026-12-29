import { useNavigate } from 'react-router-dom';
import { useConfig } from '../config/AppContext';
import { SERVICE_LINES, servicesForLine } from '../config/serviceLines';
import ServiceCard from '../components/ServiceCard';

// Homepage section for one service line ("commercial" or "loans")
export default function ServiceLine({ line }) {
  const { agentConfig } = useConfig();
  const navigate = useNavigate();
  const info = SERVICE_LINES[line];
  const services = servicesForLine(agentConfig?.services, line);

  if (services.length === 0) return null;

  return (
    <section id={info.sectionId} className="section service-line-section">
      <div className="container">
        <div className="section-header-split">
          <div className="section-header-left">
            <span className="section-subtitle">{info.subtitle}</span>
            <h2 className="section-title">{info.heading}</h2>
          </div>
          <button className="view-all-btn desktop-only-btn" onClick={() => navigate(info.path)}>
            VIEW ALL <span className="arrow">→</span>
          </button>
        </div>
        <p className="service-line-intro">{info.intro}</p>
        <div className="service-slider">
          {services.map((service) => <ServiceCard key={service.id} service={service} />)}
        </div>
      </div>
    </section>
  );
}
