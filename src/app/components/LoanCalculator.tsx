"use client";
import { useState } from "react";

export default function LoanCalculator() {
  const [amount, setAmount] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [tenureType, setTenureType] = useState("years");
  const [loanType, setLoanType] = useState("reducing");
  const [result, setResult] = useState<null | {
    emi: number; totalPayment: number; totalInterest: number; months: number;
  }>(null);

  const calculate = () => {
    const P = parseFloat(amount);
    const annualRate = parseFloat(rate) / 100;
    const months = tenureType === "years" ? parseFloat(tenure) * 12 : parseFloat(tenure);
    if (!P || !annualRate || !months) return;

    let emi: number, totalInterest: number;

    if (loanType === "reducing") {
      const r = annualRate / 12;
      emi = (P * r * Math.pow(1 + r, months)) / (Math.pow(1 + r, months) - 1);
      totalInterest = emi * months - P;
    } else {
      totalInterest = P * annualRate * (months / 12);
      emi = (P + totalInterest) / months;
    }

    setResult({ emi, totalPayment: P + totalInterest, totalInterest, months });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--navy-light)" }}>
        <h2 style={{ color: "var(--gold)", fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Loan EMI Calculator</h2>
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Loan Amount (৳)</label>
            <input className="input-field" type="number" placeholder="e.g. 500000" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Annual Interest Rate (%)</label>
            <input className="input-field" type="number" placeholder="e.g. 9" value={rate} onChange={e => setRate(e.target.value)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Tenure</label>
              <input className="input-field" type="number" placeholder="e.g. 5" value={tenure} onChange={e => setTenure(e.target.value)} />
            </div>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Unit</label>
              <select className="input-field" value={tenureType} onChange={e => setTenureType(e.target.value)}>
                <option value="years">Years</option>
                <option value="months">Months</option>
              </select>
            </div>
          </div>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Interest Type</label>
            <select className="input-field" value={loanType} onChange={e => setLoanType(e.target.value)}>
              <option value="reducing">Reducing Balance</option>
              <option value="flat">Flat Rate</option>
            </select>
          </div>
          <button className="btn-calc" onClick={calculate}>Calculate EMI</button>
        </div>
      </div>

      {result && (
        <div className="result-card">
          <p className="label-sm" style={{ marginBottom: 16 }}>Loan Repayment Summary</p>
          <div style={{ marginBottom: 16 }}>
            <p className="label-sm">Monthly EMI</p>
            <p className="highlight-num">৳{result.emi.toLocaleString("en-BD", { maximumFractionDigits: 0 })}</p>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 12 }}>
            <div style={{ background: "var(--navy)", borderRadius: 8, padding: "12px 14px" }}>
              <p className="label-sm">Total Payment</p>
              <p style={{ color: "var(--text)", fontWeight: 700, fontSize: 15, marginTop: 4 }}>
                ৳{result.totalPayment.toLocaleString("en-BD", { maximumFractionDigits: 0 })}
              </p>
            </div>
            <div style={{ background: "var(--navy)", borderRadius: 8, padding: "12px 14px" }}>
              <p className="label-sm">Total Interest</p>
              <p style={{ color: "#f87171", fontWeight: 700, fontSize: 15, marginTop: 4 }}>
                ৳{result.totalInterest.toLocaleString("en-BD", { maximumFractionDigits: 0 })}
              </p>
            </div>
          </div>
          <div style={{ background: "var(--navy)", borderRadius: 8, padding: "12px 16px", display: "flex", justifyContent: "space-between" }}>
            <span className="label-sm">Total Months</span>
            <span style={{ color: "var(--gold)", fontWeight: 700 }}>{result.months} months</span>
          </div>
        </div>
      )}
    </div>
  );
}