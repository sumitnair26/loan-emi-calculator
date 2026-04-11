
import React, { useState } from 'react';
import './App.css';
import EmiGraph from './EmiGraph';

function calculateEMI(P, r, n) {
  if (r === 0) return P / n;
  const emi = (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
  return emi;
}

function getYearlySchedule(P, annualRate, years, prepayments = {}) {
  const schedule = [];
  let principalOutstanding = P;
  let totalInterest = 0;
  let totalPrincipal = 0;
  let n = years * 12;
  let r = annualRate / 12 / 100;
  let emi = calculateEMI(P, r, n);
  let month = 1;
  let year = 1;
  let yearPrincipal = 0;
  let yearInterest = 0;
  let cumulativeInterest = 0;
  let cumulativePrincipal = 0;
  let finished = false;

  while (principalOutstanding > 0.01 && month <= years * 12 + 1 && !finished) {
    let interest = principalOutstanding * r;
    let principal = emi - interest;
    if (principal > principalOutstanding) {
      principal = principalOutstanding;
      emi = principal + interest;
      finished = true;
    }
    yearPrincipal += principal;
    yearInterest += interest;
    principalOutstanding -= principal;
    totalInterest += interest;
    totalPrincipal += principal;
    cumulativeInterest += interest;
    cumulativePrincipal += principal;

    let prepay = prepayments[year] ? Number(prepayments[year]) : 0;
    if (month % 12 === 0 || finished) {
      if (prepay > 0 && principalOutstanding > 0.01) {
        if (prepay > principalOutstanding) prepay = principalOutstanding;
        principalOutstanding -= prepay;
        yearPrincipal += prepay;
        totalPrincipal += prepay;
        cumulativePrincipal += prepay;
      }
      schedule.push({
        year,
        principalPayment: yearPrincipal,
        interestPayment: yearInterest,
        totalPayment: yearPrincipal + yearInterest,
        principalOutstanding: principalOutstanding < 0 ? 0 : principalOutstanding,
        cumulativeInterest,
        cumulativePrincipal,
        prepayment: prepay,
      });
      year++;
      yearPrincipal = 0;
      yearInterest = 0;
    }
    if (principalOutstanding < 0.01) break;
    month++;
  }
  return schedule;
}

function formatNumber(num) {
  return Number(num).toLocaleString('en-IN', { maximumFractionDigits: 2 });
}

function formatCrore(num) {
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)}Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(2)}L`;
  return `₹${Number(num).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
}

const SLIDER_CONFIG = {
  loanAmount: { min: 100000, max: 20000000, step: 50000 },
  interestRate: { min: 1, max: 20, step: 0.05 },
  tenure: { min: 1, max: 30, step: 1 },
};

function SliderInput({ label, value, rawValue, onNumberChange, onSliderChange, min, max, step, prefix, suffix }) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="emi-input-group">
      <div className="emi-input-label-row">
        <label>{label}</label>
        <div className="emi-number-input-wrap">
          {prefix && <span className="emi-input-prefix">{prefix}</span>}
          <input
            type="number"
            min={min}
            max={max}
            step={step}
            value={rawValue !== undefined ? rawValue : value}
            onChange={onNumberChange}
          />
          {suffix && <span className="emi-input-suffix">{suffix}</span>}
        </div>
      </div>
      <div className="emi-slider-wrap">
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={onSliderChange}
          className="emi-slider"
          style={{ '--pct': `${pct}%` }}
        />
        <div className="emi-slider-bounds">
          <span>{prefix}{min >= 100000 ? `${min / 100000}L` : min}{suffix}</span>
          <span>{prefix}{max >= 10000000 ? `${max / 10000000}Cr` : max >= 100000 ? `${max / 100000}L` : max}{suffix}</span>
        </div>
      </div>
    </div>
  );
}

const SUMMARY_CARDS = [
  { key: 'emi',       label: 'Monthly EMI',                    color: '#4f8cff', bg: '#eef4ff' },
  { key: 'interest',  label: 'Total Interest Payable',         color: '#ff7c52', bg: '#fff3ee' },
  { key: 'principal', label: 'Principal Amount',               color: '#22c55e', bg: '#f0fdf4' },
  { key: 'total',     label: 'Total Payment (P + I)',          color: '#a855f7', bg: '#faf5ff' },
];

function App() {
  const [loanAmountInput, setLoanAmountInput] = useState('5014000');
  const [interestRate, setInterestRate] = useState(7.85);
  const [tenure, setTenure] = useState(20);
  const [prepayments, setPrepayments] = useState({});

  const loanAmount = Number(loanAmountInput) > 0 ? Number(loanAmountInput) : 0;
  const n = tenure * 12;
  const r = interestRate / 12 / 100;
  const emi = calculateEMI(loanAmount, r, n);

  const schedule = getYearlySchedule(loanAmount, interestRate, tenure, prepayments);
  const last = schedule[schedule.length - 1] || {};
  const totalInterestWithPrepay = last.cumulativeInterest || 0;
  const totalPrincipalWithPrepay = last.cumulativePrincipal || 0;
  const totalPaymentWithPrepay = totalInterestWithPrepay + totalPrincipalWithPrepay;

  const summaryValues = {
    emi,
    interest: totalInterestWithPrepay,
    principal: loanAmount,
    total: totalPaymentWithPrepay,
  };

  const handlePrepaymentChange = (year, value) => {
    setPrepayments({ ...prepayments, [year]: value === '' ? 0 : Number(value) });
  };

  return (
    <div className="emi-app-container">
      <h1 className="emi-title">Loan EMI Calculator</h1>

      {/* Inputs */}
      <div className="emi-inputs">
        <SliderInput
          label="Loan Amount"
          prefix="₹"
          value={loanAmount || SLIDER_CONFIG.loanAmount.min}
          rawValue={loanAmountInput}
          min={SLIDER_CONFIG.loanAmount.min}
          max={SLIDER_CONFIG.loanAmount.max}
          step={SLIDER_CONFIG.loanAmount.step}
          onNumberChange={e => setLoanAmountInput(e.target.value)}
          onSliderChange={e => setLoanAmountInput(e.target.value)}
        />
        <SliderInput
          label="Interest Rate"
          suffix="% p.a."
          value={interestRate}
          min={SLIDER_CONFIG.interestRate.min}
          max={SLIDER_CONFIG.interestRate.max}
          step={SLIDER_CONFIG.interestRate.step}
          onNumberChange={e => setInterestRate(e.target.value === '' ? 0.01 : Math.max(0.01, Number(e.target.value)))}
          onSliderChange={e => setInterestRate(Number(e.target.value))}
        />
        <SliderInput
          label="Loan Tenure"
          suffix=" Yrs"
          value={tenure}
          min={SLIDER_CONFIG.tenure.min}
          max={SLIDER_CONFIG.tenure.max}
          step={SLIDER_CONFIG.tenure.step}
          onNumberChange={e => setTenure(e.target.value === '' ? 1 : Math.max(1, Number(e.target.value)))}
          onSliderChange={e => setTenure(Number(e.target.value))}
        />
      </div>

      {/* Summary */}
      <div className="emi-summary-section">
        <div className="emi-summary-cards">
          {SUMMARY_CARDS.map(card => (
            <div key={card.key} className="emi-stat-card" style={{ '--card-color': card.color, '--card-bg': card.bg }}>
              <div className="emi-stat-bar" />
              <div className="emi-stat-label">{card.label}</div>
              <div className="emi-stat-value">{formatCrore(summaryValues[card.key])}</div>
            </div>
          ))}
        </div>
        <div className="emi-graph-wrap">
          <EmiGraph principal={loanAmount} interest={totalInterestWithPrepay} />
        </div>
      </div>

      {/* Schedule Table */}
      <div className="emi-schedule">
        <h2 className="emi-section-title">Loan Repayment Schedule <span>(Yearly)</span></h2>
        <div className="emi-table-wrapper">
          <table className="emi-table">
            <thead>
              <tr>
                <th>Year</th>
                <th className="col-principal">Principal Payment</th>
                <th className="col-interest">Interest Payment</th>
                <th>Total Payment</th>
                <th>Principal Outstanding</th>
                <th className="col-interest">Cumulative Interest</th>
                <th className="col-principal">Cumulative Principal</th>
                <th>Prepayments</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((row) => {
                const hasPrepay = row.prepayment > 0;
                const outstandingPct = loanAmount > 0 ? (row.principalOutstanding / loanAmount) * 100 : 0;
                return (
                  <tr key={row.year} className={hasPrepay ? 'row-prepaid' : ''}>
                    <td>
                      <div className="year-cell">
                        {row.year}
                        {hasPrepay && <span className="prepay-badge">Prepaid</span>}
                      </div>
                    </td>
                    <td className="col-principal">₹ {formatNumber(row.principalPayment)}</td>
                    <td className="col-interest">₹ {formatNumber(row.interestPayment)}</td>
                    <td>₹ {formatNumber(row.totalPayment)}</td>
                    <td>
                      <div className="outstanding-cell">
                        <span>₹ {formatNumber(row.principalOutstanding)}</span>
                        <div className="outstanding-bar-track">
                          <div
                            className="outstanding-bar-fill"
                            style={{ width: `${outstandingPct}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="col-interest">₹ {formatNumber(row.cumulativeInterest)}</td>
                    <td className="col-principal">₹ {formatNumber(row.cumulativePrincipal)}</td>
                    <td>
                      <input
                        type="number"
                        min="0"
                        value={prepayments[row.year] || ''}
                        onChange={e => handlePrepaymentChange(row.year, e.target.value)}
                        className="emi-prepay-input"
                        placeholder="0"
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <footer className="emi-footer">Loan EMI Calculator &copy; {new Date().getFullYear()}</footer>
    </div>
  );
}

export default App;
