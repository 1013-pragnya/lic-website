import React, { lazy, useState, useEffect, useRef } from 'react';
import { Target, TrendingUp, Info, Coins, ShieldCheck, ArrowRight } from 'lucide-react';
import Button from '../components/Button';
import { agentConfig } from '../config/agentConfig';
import WhenVisible from '../components/WhenVisible';
import './Calculator.css';

const ThreeDWealthScene = lazy(() => import('../components/ThreeDWealthScene'));

export default function Calculator() {
  const [investment, setInvestment] = useState(10000); // Monthly investment
  const [years, setYears] = useState(15); // Time period
  const [goal, setGoal] = useState(5000000); // Goal amount

  // Outputs
  const [totalInvested, setTotalInvested] = useState(0);
  const [futureValue, setFutureValue] = useState(0);
  const [gains, setGains] = useState(0);
  const [surplusOrShortfall, setSurplusOrShortfall] = useState(0);
  const [additionalNeeded, setAdditionalNeeded] = useState(0);

  // Interest rate assumption (6.8% compounding monthly, standard for premium LIC savings combo plans)
  const interestRate = 0.068;

  useEffect(() => {
    const total = investment * 12 * years;
    setTotalInvested(total);

    // Compound Interest Formula (Monthly compounding)
    const r = interestRate;
    const n = 12; // Monthly
    const t = years;
    const ratePerPeriod = r / n;
    const totalPeriods = n * t;

    // FV = P * [((1 + i)^t - 1) / i] * (1 + i) (Invested at start of month)
    const compoundFactor = (Math.pow(1 + ratePerPeriod, totalPeriods) - 1) / ratePerPeriod;
    const calculatedFV = Math.round(investment * compoundFactor * (1 + ratePerPeriod));
    
    setFutureValue(calculatedFV);
    setGains(Math.max(0, calculatedFV - total));

    const diff = calculatedFV - goal;
    setSurplusOrShortfall(diff);

    // If goal is not reached, calculate how much more they need monthly
    if (diff < 0) {
      const neededInvestment = Math.round(goal / (compoundFactor * (1 + ratePerPeriod)));
      setAdditionalNeeded(Math.max(0, neededInvestment - investment));
    } else {
      setAdditionalNeeded(0);
    }
  }, [investment, years, goal]);

  // Format currency to Indian style (lakhs/crores)
  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0
    }).format(value);
  };

  // Generate SVG graph coordinates
  const getGraphPath = () => {
    const width = 450;
    const height = 180;
    const padding = 15;
    const maxVal = Math.max(futureValue, goal) || 1000000;
    const points = [];

    for (let i = 0; i <= years; i++) {
      const t = i;
      const ratePerPeriod = interestRate / 12;
      const totalPeriods = 12 * t;
      const compoundFactor = totalPeriods === 0 ? 0 : (Math.pow(1 + ratePerPeriod, totalPeriods) - 1) / ratePerPeriod;
      const val = Math.round(investment * compoundFactor * (1 + ratePerPeriod));
      
      const x = padding + (i / years) * (width - 2 * padding);
      const y = height - padding - (val / maxVal) * (height - 2 * padding);
      points.push(`${x},${y}`);
    }

    return `M ${points.join(' L ')}`;
  };

  // Generate straight line for Principal Invested
  const getPrincipalPath = () => {
    const width = 450;
    const height = 180;
    const padding = 15;
    const maxVal = Math.max(futureValue, goal) || 1000000;
    const points = [];

    for (let i = 0; i <= years; i++) {
      const val = investment * 12 * i;
      const x = padding + (i / years) * (width - 2 * padding);
      const y = height - padding - (val / maxVal) * (height - 2 * padding);
      points.push(`${x},${y}`);
    }

    return `M ${points.join(' L ')}`;
  };

  // Y coordinate of horizontal Goal line
  const getGoalY = () => {
    const height = 180;
    const padding = 15;
    const maxVal = Math.max(futureValue, goal) || 1000000;
    return height - padding - (goal / maxVal) * (height - 2 * padding);
  };

  const handleConsult = () => {
    const text = encodeURIComponent(`Hi ${agentConfig.name.split(' ')[0]}, I used your Wealth Planning Calculator:
- Monthly Investment: ${formatCurrency(investment)}
- Time Period: ${years} Years
- Target Goal: ${formatCurrency(goal)}
- Estimated Wealth: ${formatCurrency(futureValue)}
Please advise on the best LIC plans to achieve this goal.`);
    const whatsappNum = agentConfig.contact.whatsapp?.replace(/\D/g, '') || '';
    window.open(`https://wa.me/${whatsappNum}?text=${text}`, '_blank');
  };

  return (
    <section id="calculator" className="section calculator-section">
      <div className="container">
        
        <div className="section-header">
          <span className="section-subtitle">Wealth Projection</span>
          <h2 className="section-title">Financial Planning Calculator</h2>
        </div>

        <div className="grid-2 calculator-grid">
          
          {/* Sliders Input Card */}
          <div className="calculator-input-card glass-panel">
            <h3 className="input-card-title">Define Your Goals</h3>
            
            {/* Input 1: Monthly Saving */}
            <div className="slider-group">
              <div className="slider-info">
                <label className="slider-label" htmlFor="calculator-investment">Monthly Investment</label>
                <span className="slider-value text-gold">{formatCurrency(investment)}</span>
              </div>
              <input 
                type="range" 
                min="2000" 
                max="100000" 
                step="1000" 
                id="calculator-investment"
                value={investment}
                onChange={(e) => setInvestment(Number(e.target.value))}
                className="custom-range-slider"
              />
              <div className="slider-limits">
                <span>₹2,000</span>
                <span>₹1,00,000</span>
              </div>
            </div>

            {/* Input 2: Time Period */}
            <div className="slider-group">
              <div className="slider-info">
                <label className="slider-label" htmlFor="calculator-years">Time Period</label>
                <span className="slider-value text-gold">{years} Years</span>
              </div>
              <input 
                type="range" 
                min="5" 
                max="30" 
                step="1" 
                id="calculator-years"
                value={years}
                onChange={(e) => setYears(Number(e.target.value))}
                className="custom-range-slider"
              />
              <div className="slider-limits">
                <span>5 Yrs</span>
                <span>30 Yrs</span>
              </div>
            </div>

            {/* Input 3: Target Goal */}
            <div className="slider-group">
              <div className="slider-info">
                <label className="slider-label" htmlFor="calculator-goal">Target Goal Amount</label>
                <span className="slider-value text-gold">{formatCurrency(goal)}</span>
              </div>
              <input 
                type="range" 
                min="500000" 
                max="30000000" 
                step="50000" 
                id="calculator-goal"
                value={goal}
                onChange={(e) => setGoal(Number(e.target.value))}
                className="custom-range-slider"
              />
              <div className="slider-limits">
                <span>₹5 Lakhs</span>
                <span>₹3 Crores</span>
              </div>
            </div>

            <div className="calculator-info-note">
              <Info size={16} className="info-icon text-gold" />
              <span>Assumed wealth growth at 6.8% compounding annually with LIC safety.</span>
            </div>
          </div>

          {/* Results Card */}
          <div className="calculator-results-card glass-panel">
            <h3 className="results-card-title">Wealth Projections</h3>
            
            <div className="results-grid">
              
              <div className="results-stat-box">
                <span className="label">Total Amount Invested</span>
                <span className="value">{formatCurrency(totalInvested)}</span>
              </div>

              <div className="results-stat-box highlight-box">
                <span className="label">Future Value Estimate</span>
                <span className="value text-gradient-gold">{formatCurrency(futureValue)}</span>
              </div>

            </div>

            {/* 3D Scene Viewport and SVG graph together in flex column */}
            <div className="projection-visuals-container">
              {/* 3D Stacking Coins Panel */}
              <WhenVisible className="calculator-scene-slot">
                <ThreeDWealthScene
                  totalInvested={totalInvested}
                  futureValue={futureValue}
                  goal={goal}
                />
              </WhenVisible>

              {/* Animated SVG Graph */}
              <div className="svg-graph-container">
                <svg width="100%" height="100%" viewBox="0 0 450 180" preserveAspectRatio="none" className="graph-svg">
                  {/* Grid Lines */}
                  <line x1="15" y1="15" x2="435" y2="15" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="15" y1="90" x2="435" y2="90" stroke="rgba(255,255,255,0.03)" strokeWidth="1" />
                  <line x1="15" y1="165" x2="435" y2="165" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />
                  
                  {/* Paths */}
                  <path d={getPrincipalPath()} fill="none" stroke="#1b4d8f" strokeWidth="2.5" strokeDasharray="4" />
                  <path d={getGraphPath()} fill="none" stroke="url(#goldGrad)" strokeWidth="3" className="chart-line-draw" />
                  
                  {/* Goal Line */}
                  <line x1="15" y1={getGoalY()} x2="435" y2={getGoalY()} stroke="#10b981" strokeWidth="1.5" strokeDasharray="6,4" />
                  <text x="20" y={Math.max(25, getGoalY() - 6)} fill="#10b981" fontSize="10" fontWeight="bold">Target Goal</text>

                  {/* Gradient definition */}
                  <defs>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="#f7d780" />
                      <stop offset="50%" stopColor="#cfa844" />
                      <stop offset="100%" stopColor="#9e7a24" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="graph-legends">
                  <span className="legend-item"><span className="line dash-blue" />Principal</span>
                  <span className="legend-item"><span className="line solid-gold" />Future Wealth</span>
                </div>
              </div>
            </div>

            {/* Goal Outcome Banner */}
            <div className={`goal-banner ${surplusOrShortfall >= 0 ? 'success' : 'shortfall'}`}>
              {surplusOrShortfall >= 0 ? (
                <>
                  <ShieldCheck size={20} className="banner-icon" />
                  <span>
                    <strong>Goal Achieved!</strong> You will exceed your target by <strong>{formatCurrency(surplusOrShortfall)}</strong>.
                  </span>
                </>
              ) : (
                <>
                  <Coins size={20} className="banner-icon" />
                  <span>
                    <strong>Shortfall of {formatCurrency(Math.abs(surplusOrShortfall))}.</strong> Invest <strong>{formatCurrency(additionalNeeded)}/mo</strong> more to reach your goal.
                  </span>
                </>
              )}
            </div>

            <Button variant="primary" onClick={handleConsult} className="calculator-consult-btn">
              Consult {agentConfig.name.split(' ')[0]} & Start Planning <ArrowRight size={16} />
            </Button>
          </div>

        </div>

      </div>
    </section>
  );
}
