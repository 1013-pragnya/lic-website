import { Link } from 'react-router-dom';
import './PremiumPartnerPage.css';
import '../components/Services.css';

export default function NotFound() {
  return (
    <main className="premium-partner-page">
      <div className="service-hero">
        <div className="container">
          <span className="partner-badge">404</span>
          <h1 className="partner-hero-title">Page not found</h1>
          <p className="partner-hero-subtitle">This page does not exist or has moved.</p>
          <div className="service-actions">
            <Link to="/" className="btn btn-primary"><span className="btn-content">Go to homepage</span></Link>
          </div>
        </div>
      </div>
    </main>
  );
}
