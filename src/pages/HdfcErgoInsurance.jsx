import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useConfig } from '../config/AppContext';
import Button from '../components/Button';
import PlanBanner from '../components/PlanBanner';
import { Shield, CheckCircle, X, ArrowLeft, ArrowDown } from 'lucide-react';
import './RealEstateAll.css';
import './PremiumPartnerPage.css';
import '../sections/Plans.css';
import '../components/Services.css';


export default function HdfcErgoInsurance() {
  const { agentConfig } = useConfig();
  const navigate = useNavigate();
  const [openPlan, setSelectedPlan] = useState(null);
  const selectedPlan = openPlan && (agentConfig?.plans?.find(plan => plan.id === openPlan.id) || openPlan);

  // Scroll to top on mount
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const plans = (agentConfig?.plans || []).filter(
    plan => !plan.hidden && plan.provider && plan.provider.toLowerCase().includes('hdfc')
  );

  const handleOpenModal = (plan) => {
    setSelectedPlan(plan);
    document.body.style.overflow = 'hidden';
  };

  const handleCloseModal = () => {
    setSelectedPlan(null);
    document.body.style.overflow = 'auto';
  };

  const handleEnquire = (title) => {
    handleCloseModal();
    navigate(`/?tab=insurance&plan=health#contact`);
  };

  const scrollToPlans = () => {
    const el = document.getElementById('hdfc-plans-grid');
    if (el) {
      window.scrollTo({
        top: el.offsetTop - 100,
        behavior: 'smooth'
      });
    }
  };

  return (
    <main className="premium-partner-page hdfc-insurance-page">
      {/* Premium Hero Banner */}
      <section 
        className="partner-hero" 
        style={{ backgroundImage: `url('https://images.unsplash.com/photo-1532938911079-1b06ac7ceec7?auto=format&fit=crop&q=80&w=1920')` }}
      >
        <div className="partner-hero-nav">
          <button className="back-btn" onClick={() => navigate('/')}>
            <ArrowLeft size={16} /> Back to Home
          </button>
        </div>

        <div className="partner-hero-container">
          <div className="partner-hero-content">
            <div className="partner-badge">
              <Shield size={14} /> Health &amp; General Insurance
            </div>
            <h1 className="partner-hero-title">
              HDFC ERGO <span className="highlight-gold">Insurance</span>
            </h1>
            <p className="partner-hero-subtitle">
              Health and general insurance from HDFC ERGO, with local help in Hyderabad to compare options, understand the terms and apply.
            </p>
            <button className="partner-hero-btn" onClick={scrollToPlans}>
              VIEW HDFC ERGO PLANS <ArrowDown size={18} />
            </button>
          </div>
        </div>
      </section>

      {/* Plans Section */}
      <section className="partner-plans-section" id="hdfc-plans-grid">
        <div className="container">
          <div className="partner-section-header">
            <span className="partner-section-subtitle">Official Partner Products</span>
            <h2 className="partner-section-title">EXCLUSIVE HDFC ERGO PLANS</h2>
          </div>

          {plans.length === 0 ? (
            <div className="no-results glass-panel" style={{ textAlign: 'center', padding: '40px' }}>
              <Shield size={48} className="text-gold float-animation" style={{ margin: '0 auto 16px' }} />
              <h3>Ask us about HDFC ERGO plans</h3>
              <p>Plan details are not listed here right now. Call or WhatsApp us and we will go through what is available.</p>
            </div>
          ) : (
            <div className="premium-insurance-grid">
              {plans.map((plan) => {
                // Truncate description at 95 characters without appending "..."
                const truncateDesc = (text) => {
                  if (text && text.length > 95) {
                    const cleanText = text.substring(0, 95);
                    const lastSpace = cleanText.lastIndexOf(" ");
                    return cleanText.substring(0, lastSpace > 0 ? lastSpace : 95);
                  }
                  return text;
                };

                // Show only first 4 benefits on the card
                const cardBenefits = (plan.benefits || []).slice(0, 4);

                return (
                  <div 
                    key={plan.id} 
                    className="premium-insurance-card"
                    onClick={() => handleOpenModal(plan)}
                  >
                    <div className="card-image-wrapper">
                      <PlanBanner plan={plan} />
                    </div>
                    
                    <div className="card-details-wrapper">
                      <span className="card-product-category">
                        {plan.category || `${plan.provider} Insurance`}
                      </span>
                      <h3 className="card-product-title">
                        {plan.title}
                      </h3>
                      
                      <p className="card-product-desc">
                        {truncateDesc(plan.description)}
                      </p>
                      
                      <ul className="card-benefits-list">
                        {cardBenefits.map((benefit, idx) => (
                          <li key={idx} className="card-benefit-item">
                            <CheckCircle size={14} className="text-gold" style={{ flexShrink: 0 }} />
                            <span>{benefit}</span>
                          </li>
                        ))}
                      </ul>

                      <Button 
                        variant="primary" 
                        className="card-cta-btn"
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          handleOpenModal(plan); 
                        }}
                      >
                        View Details
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* General guidance only. Cover, limits and prices belong to the policy documents. */}
      <div className="container service-page-body">
        <section className="service-overview">
          <h2>Choosing an HDFC ERGO policy in Hyderabad</h2>
          <p>
            HDFC ERGO is a general insurance company, so its policies cover needs such as health, vehicles, travel and property
            rather than life insurance. Shamsuddin Ratnani can help you work out which type of policy fits your situation, go
            through the policy wording with you and explain the terms in plain language before you decide.
          </p>
          <p>
            Plans, prices and conditions change, and the final terms depend on the details you give in the proposal form. We
            check what is currently available for you when you enquire, so you are not relying on old information.
          </p>
        </section>

        <div className="service-detail-grid">
          <section className="glass-panel service-detail-panel">
            <h2>What to check before you buy</h2>
            <ul className="service-list">
              {[
                'What the policy covers and, just as important, what it does not',
                'Waiting periods, especially for existing health conditions',
                'Any limits, deductible or share of the bill you would pay yourself',
                'Which hospitals or garages near you are on the current network list',
                'How renewal works and what happens if you miss the due date'
              ].map(item => <li key={item}><CheckCircle size={18} aria-hidden="true" /><span>{item}</span></li>)}
            </ul>
          </section>
          <section className="glass-panel service-detail-panel">
            <h2>Details to keep ready</h2>
            <ul className="service-list">
              {[
                'Identity and address proof for the person buying the policy',
                'Names and dates of birth of everyone to be covered',
                'Medical history, for a health policy',
                'Registration certificate and previous policy, for a vehicle',
                'Your existing policy, if you are renewing or changing insurer'
              ].map(item => <li key={item}><CheckCircle size={18} aria-hidden="true" /><span>{item}</span></li>)}
            </ul>
          </section>
        </div>

        <section className="service-faqs">
          <h2>Common questions</h2>
          <div>
            <h3>Can you help if I already have a policy?</h3>
            <p>Yes. Bring your current policy and renewal notice. We can go through the cover with you and explain your options before the due date.</p>
          </div>
          <div>
            <h3>What should I do if I need to make a claim?</h3>
            <p>Contact the insurer as soon as you can, using the claim details printed on your policy, and keep all bills and reports. We can help you understand which papers are being asked for. The insurer decides every claim.</p>
          </div>
          <div>
            <h3>Why should I give full details in the proposal form?</h3>
            <p>The insurer relies on those answers. Leaving out a health condition or an earlier claim can cause problems later, so ask us if you are unsure about any question.</p>
          </div>
        </section>

        <nav className="service-others" aria-label="Related pages">
          <h2>Related pages</h2>
          <Link to="/health-insurance/plans">Health &amp; life plans</Link>
          <Link to="/insurance/commercial/motor-insurance">Motor insurance</Link>
          <Link to="/insurance/partners">All insurance partners</Link>
        </nav>
        <p className="service-note">
          Insurance is the subject matter of solicitation. Cover, exclusions and premium depend on the insurer and the policy
          you choose. Please read the policy wording before buying.
        </p>
      </div>

      {/* Plan Details Modal Sheet */}
      {selectedPlan && (
        <div className="modal-backdrop" onClick={handleCloseModal}>
          <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close-btn" onClick={handleCloseModal} aria-label="Close modal">
              <X size={20} />
            </button>
            
            <div className="modal-header">
              <div className="modal-icon-box">
                <Shield size={30} className="modal-icon" />
              </div>
              <div className="modal-title-wrapper">
                <span className="modal-provider-label text-gold">{selectedPlan.provider}</span>
                <h3 className="modal-title">{selectedPlan.title}</h3>
                <span className="modal-tagline">{selectedPlan.tagline}</span>
              </div>
            </div>

            {selectedPlan.image && (
              <div className="modal-flyer-wrapper" style={{ padding: '0 24px 16px', borderBottom: '1px solid var(--border-glass)', marginBottom: '16px' }}>
                <img 
                  src={selectedPlan.image} 
                  alt={selectedPlan.title} 
                  style={{ width: '100%', maxHeight: '320px', objectFit: 'contain', borderRadius: '8px', cursor: 'zoom-in', display: 'block', margin: '0 auto' }} 
                  onClick={() => window.open(selectedPlan.image, '_blank')}
                  title="Click to view full flyer"
                />
              </div>
            )}

            <div className="modal-body-grid">
              {/* Benefits */}
              <div className="modal-col benefits-col">
                <h4 className="modal-col-title">Key Policy Benefits</h4>
                <ul className="modal-benefits-list">
                  {selectedPlan.benefits?.map((benefit, index) => (
                    <li key={index} className="modal-benefit-item">
                      <CheckCircle size={16} className="benefit-check" />
                      <span>{benefit}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Eligibility */}
              <div className="modal-col eligibility-col">
                <h4 className="modal-col-title">Eligibility Criteria</h4>
                <div className="eligibility-table">
                  <div className="eligibility-row">
                    <span className="label">Entry Age:</span>
                    <span className="val">Min: {selectedPlan.eligibility?.minAge || 'N/A'} / Max: {selectedPlan.eligibility?.maxAge || 'N/A'}</span>
                  </div>
                  <div className="eligibility-row">
                    <span className="label">Policy Term:</span>
                    <span className="val">{selectedPlan.eligibility?.term || 'N/A'}</span>
                  </div>
                  <div className="eligibility-row">
                    <span className="label">Min Sum Assured:</span>
                    <span className="val">{selectedPlan.eligibility?.minSumAssured || 'N/A'}</span>
                  </div>
                </div>

                <div className="modal-actions">
                  <Button variant="primary" onClick={() => handleEnquire(selectedPlan.title)}>
                    Consult About This Plan
                  </Button>
                  <Button variant="secondary" onClick={handleCloseModal}>
                    Close
                  </Button>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </main>
  );
}
