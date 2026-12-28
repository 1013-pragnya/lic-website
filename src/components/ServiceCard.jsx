import { Link } from 'react-router-dom';
import { ArrowRight, Check, Shield } from 'lucide-react';
import { useConfig } from '../config/AppContext';
import { serviceImage, servicePath } from '../config/serviceLines';
import { serviceIcons } from './serviceIcons';
import './Services.css';

export default function ServiceCard({ service }) {
  const { agentConfig } = useConfig();
  const Icon = serviceIcons[service.icon] || Shield;
  const image = serviceImage(service, agentConfig?.media);
  return (
    <Link to={servicePath(service)} className="service-card glass-panel glass-panel-hover">
      {image && (
        <img className="service-card-image" src={image} alt="" width="1200" height="675" loading="lazy" decoding="async" />
      )}
      <div className="service-card-body">
        <span className="service-icon"><Icon size={26} aria-hidden="true" /></span>
        <h3 className="service-card-title">{service.title}</h3>
        <p className="service-card-tagline">{service.tagline}</p>
        <ul className="service-list">
          {(service.benefits || []).slice(0, 3).map((item) => (
            <li key={item}><Check size={16} aria-hidden="true" /><span>{item}</span></li>
          ))}
        </ul>
        <span className="service-card-more">View details <ArrowRight size={16} aria-hidden="true" /></span>
      </div>
    </Link>
  );
}
