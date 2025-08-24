
import React, { useState } from 'react';
import './App.css';

function calculateEMI(P, r, n) {
  // P = principal, r = monthly interest rate, n = number of months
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

    // Prepayment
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

function App() {
  const [loanAmountInput, setLoanAmountInput] = useState('5014000');
  const [interestRate, setInterestRate] = useState(7.85);
  const [tenure, setTenure] = useState(20);
  const [prepayments, setPrepayments] = useState({});

  // Input validation handlers
  const handleLoanAmountChange = (e) => {
    setLoanAmountInput(e.target.value);
  };
  const handleInterestRateChange = (e) => {
    const value = e.target.value;
    setInterestRate(value === '' ? 0.01 : Math.max(0.01, Number(value)));
  };
  const handleTenureChange = (e) => {
    const value = e.target.value;
    setTenure(value === '' ? 1 : Math.max(1, Number(value)));
  };

  // Parse loan amount for calculations, default to 0 if empty or invalid
  const loanAmount = Number(loanAmountInput) > 0 ? Number(loanAmountInput) : 0;
  const n = tenure * 12;
  const r = interestRate / 12 / 100;
  const emi = calculateEMI(loanAmount, r, n);
  let totalPayment = emi * n;
  let totalInterest = totalPayment - loanAmount;

  // Recalculate with prepayments
  const schedule = getYearlySchedule(loanAmount, interestRate, tenure, prepayments);
  const last = schedule[schedule.length - 1] || {};
  const totalInterestWithPrepay = last.cumulativeInterest || 0;
  const totalPrincipalWithPrepay = last.cumulativePrincipal || 0;
  const totalPaymentWithPrepay = totalInterestWithPrepay + totalPrincipalWithPrepay;

  // Handlers
  const handlePrepaymentChange = (year, value) => {
    setPrepayments({ ...prepayments, [year]: value === '' ? 0 : Number(value) });
  };

  return (
    <div className="emi-app-container">
      <h1 className="emi-title">Loan EMI Calculator</h1>
      <div className="emi-inputs">
        <div className="emi-input-group">
          <label>Loan Amount (Rs.)</label>
          <input
            type="number"
            min="1"
            value={loanAmountInput}
            onChange={handleLoanAmountChange}
          />
        </div>
        <div className="emi-input-group">
          <label>Interest Rate (% p.a.)</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={interestRate}
            onChange={handleInterestRateChange}
          />
        </div>
        <div className="emi-input-group">
          <label>Loan Tenure (Years)</label>
          <input
            type="number"
            min="1"
            value={tenure}
            onChange={handleTenureChange}
          />
        </div>
      </div>

      <div className="emi-summary">
        <h2>Summary</h2>
        <div className="emi-summary-grid">
          <div>
            <span className="emi-summary-label">EMI</span>
            <span className="emi-summary-value">₹ {formatNumber(emi)}</span>
          </div>
          <div>
            <span className="emi-summary-label">Total Interest Payable</span>
            <span className="emi-summary-value">₹ {formatNumber(totalInterestWithPrepay)}</span>
          </div>
          <div>
            <span className="emi-summary-label">Principal Amount</span>
            <span className="emi-summary-value">₹ {formatNumber(loanAmount)}</span>
          </div>
          <div>
            <span className="emi-summary-label">Total Payment (Principal + Interest)</span>
            <span className="emi-summary-value">₹ {formatNumber(totalPaymentWithPrepay)}</span>
          </div>
        </div>
      </div>



      <div className="emi-schedule">
        <h2>Loan Repayment Schedule (Yearly)</h2>
        <div className="emi-table-wrapper">
          <table className="emi-table">
            <thead>
              <tr>
                <th>Year</th>
                <th>Principal Payment (P)</th>
                <th>Interest Payment (I)</th>
                <th>Total Payment (P+I)</th>
                <th>Principal Outstanding</th>
                <th>Cumulative Interest</th>
                <th>Cumulative Principal</th>
                <th>Prepayments</th>
              </tr>
            </thead>
            <tbody>
              {schedule.map((row, idx) => (
                <tr key={row.year}>
                  <td>{row.year}</td>
                  <td>₹ {formatNumber(row.principalPayment)}</td>
                  <td>₹ {formatNumber(row.interestPayment)}</td>
                  <td>₹ {formatNumber(row.totalPayment)}</td>
                  <td>₹ {formatNumber(row.principalOutstanding)}</td>
                  <td>₹ {formatNumber(row.cumulativeInterest)}</td>
                  <td>₹ {formatNumber(row.cumulativePrincipal)}</td>
                  <td>
                    <input
                      type="number"
                      min="0"
                      value={prepayments[row.year] || ''}
                      onChange={e => handlePrepaymentChange(row.year, e.target.value)}
                      className="emi-prepay-input"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      <footer className="emi-footer">Loan EMI Calculator &copy; {new Date().getFullYear()}</footer>
    </div>
  );
}

export default App;
