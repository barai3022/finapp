"use client";
import { useState } from "react";

export default function FDRCalculator() {
  const [principal, setPrincipal] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [tenureType, setTenureType] = useState("years");
  const [compounding, setCompounding] = useState("quarterly");
  const [result, setResult] = useState<null | {
    maturity: number; interest: number; effectiveRate: number;
  }>(null);

  const compoundingMap: Record<string, number> = {
    monthly: 12, quarterly: 4, "half-yearly": 2, yearly: 1,
  };

  const calculate = () => {
    const P = parseFloat(principal);
    const r = parseFloat(rate) / 100;
    const n = compoundingMap[compounding];
    const t = tenureType === "months" ? parseFloat(tenure) / 12 : parseFloat(tenure);
    if (!P || !r || !t) return;

    const maturity = P * Math.pow(1 + r / n, n * t);
    const interest = maturity - P;
    const effectiveRate = (Math.pow(1 + r / n, n) - 1) * 100;
    setResult({ maturity, interest, effectiveRate });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--navy-light)" }}>
        <h2 style={{ color: "var(--gold)", fontSize: 18, fontWeight: 700, marginBottom: 16 }}>Fixed Deposit Calculator</h2>
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Principal Amount (৳)</label>
            <input className="input-field" type="number" placeholder="e.g. 100000" value={principal} onChange={e => setPrincipal(e.target.value)} />
          </div>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Annual Interest Rate (%)</label>
            <input className="input-field" type="number" placeholder="e.g. 8.5" value={rate} onChange={e => setRate(e.target.value)} />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Tenure</label>
              <input className="input-field" type="number" placeholder="e.g. 3" value={tenure} onChange={e => setTenure(e.target.value)} />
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
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Compounding Frequency</label>
            <select className="input-field" value={compounding} onChange={e => setCompounding(e.target.value)}>
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="half-yearly">Half-Yearly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <button className="btn-calc" onClick={calculate}>Calculate FDR</button>
        </div>
      </div>

      {result && (
        <div className="result-card">
          <p className="label-sm" style={{ marginBottom: 16 }}>FDR Maturity Summary</p>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
            <div>
              <p className="label-sm">Maturity Amount</p>
              <p className="highlight-num">৳{result.maturity.toLocaleString("en-BD", { maximumFractionDigits: 0 })}</p>
            </div>
            <div>
              <p className="label-sm">Interest Earned</p>
              <p className="highlight-num" style={{ color: "var(--teal)", fontSize: "1.5rem" }}>
                ৳{result.interest.toLocaleString("en-BD", { maximumFractionDigits: 0 })}
              </p>
            </div>
          </div>
          <div style={{ background: "var(--navy)", borderRadius: 8, padding: "12px 16px", display: "flex", justifyContent: "space-between" }}>
            <span className="label-sm">Effective Annual Rate</span>
            <span style={{ color: "var(--gold)", fontWeight: 700 }}>{result.effectiveRate.toFixed(2)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}