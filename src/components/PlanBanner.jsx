import { useEffect, useRef, useState } from 'react';
import { useConfig } from '../config/AppContext';
import licLogo from '../assets/lic-logo.webp';
import tataLogo from '../assets/tata-logo.webp';
import hdfcLogo from '../assets/hdfc-logo.webp';
import careLogo from '../assets/care-logo.webp';
import starLogo from '../assets/star-logo.webp';

const providerLogos = {
  'LIC': licLogo,
  'TATA AIG': tataLogo,
  'HDFC ERGO': hdfcLogo,
  'CARE HEALTH': careLogo,
  'CARE': careLogo,
  'STAR HEALTH': starLogo,
  'STAR': starLogo
};

// The picture at the top of a plan card. Uploaded pictures are large, so they are left out of
// the first page load and each one is fetched when its card comes near the screen.
export default function PlanBanner({ plan }) {
  const { id, image, title, provider } = plan;
  const { loadPlanImage } = useConfig();
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState(false);
  const ref = useRef(null);
  const waiting = image === undefined;

  useEffect(() => {
    if (!waiting) return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some(entry => entry.isIntersecting)) return;
      observer.disconnect();
      loadPlanImage(id);
    }, { rootMargin: '300px', scrollMargin: '300px' });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [waiting, id, loadPlanImage]);

  if (!waiting && (error || !image)) {
    const logo = providerLogos[provider?.toUpperCase()];
    return (
      <div className="fallback-banner">
        {logo ? (
          <div className="fallback-banner-logo-wrapper">
            <img src={logo} alt={provider} loading="lazy" style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} />
          </div>
        ) : (
          <span style={{ fontSize: '0.9rem', fontWeight: '800', color: 'var(--primary-gold)' }}>
            {provider}
          </span>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} style={{ position: 'relative', width: '100%', height: '220px', overflow: 'hidden', borderRadius: '20px 20px 0 0' }}>
      {!loaded && (
        <div
          className="skeleton-banner"
          style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', zIndex: 2 }}
        />
      )}
      {!waiting && (
        <img
          src={image}
          alt={title}
          loading="lazy"
          onLoad={() => setLoaded(true)}
          onError={() => setError(true)}
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block'
          }}
        />
      )}
    </div>
  );
}
