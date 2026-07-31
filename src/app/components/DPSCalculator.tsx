"use client";
import { useState } from "react";

export default function DPSCalculator() {
  const [monthly, setMonthly] = useState("");
  const [rate, setRate] = useState("");
  const [tenure, setTenure] = useState("");
  const [result, setResult] = useState<null | {
    totalDeposit: number; maturity: number; interest: number;
    breakdown: { year: number; balance: number }[];
  }>(null);

  const calculate = () => {
    const P = parseFloat(monthly);
    const r = parseFloat(rate) / 100 / 12;
    const n = parseFloat(tenure) * 12;
    if (!P || !r || !n) return;

    const maturity = P * ((Math.pow(1 + r, n) - 1) / r) * (1 + r);
    const totalDeposit = P * n;
    const interest = maturity - totalDeposit;

    const breakdown = [];
    for (let y = 1; y <= parseFloat(tenure); y++) {
      const months = y * 12;
      const bal = P * ((Math.pow(1 + r, months) - 1) / r) * (1 + r);
      breakdown.push({ year: y, balance: bal });
    }

    setResult({ totalDeposit, maturity, interest, breakdown });
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--navy-light)" }}>
        <h2 style={{ color: "var(--gold)", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>DPS Calculator</h2>
        <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>Deposit Pension Scheme — monthly savings plan</p>
        <div style={{ display: "grid", gap: 14 }}>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Monthly Deposit (৳)</label>
            <input className="input-field" type="number" placeholder="e.g. 5000" value={monthly} onChange={e => setMonthly(e.target.value)} />
          </div>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Annual Interest Rate (%)</label>
            <input className="input-field" type="number" placeholder="e.g. 7.5" value={rate} onChange={e => setRate(e.target.value)} />
          </div>
          <div>
            <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Tenure (Years)</label>
            <input className="input-field" type="number" placeholder="e.g. 5" value={tenure} onChange={e => setTenure(e.target.value)} />
          </div>
          <button className="btn-calc" onClick={calculate}>Calculate DPS</button>
        </div>
      </div>

      {result && (
        <>
          <div className="result-card">
            <p className="label-sm" style={{ marginBottom: 16 }}>DPS Maturity Summary</p>
            <div style={{ marginBottom: 16 }}>
              <p className="label-sm">Total Maturity Value</p>
              <p className="highlight-num">৳{result.maturity.toLocaleString("en-BD", { maximumFractionDigits: 0 })}</p>
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
              <div style={{ background: "var(--navy)", borderRadius: 8, padding: "12px 14px" }}>
                <p className="label-sm">Total Deposited</p>
                <p style={{ color: "var(--text)", fontWeight: 700, fontSize: 15, marginTop: 4 }}>
                  ৳{result.totalDeposit.toLocaleString("en-BD", { maximumFractionDigits: 0 })}
                </p>
              </div>
              <div style={{ background: "var(--navy)", borderRadius: 8, padding: "12px 14px" }}>
                <p className="label-sm">Interest Earned</p>
                <p style={{ color: "var(--teal)", fontWeight: 700, fontSize: 15, marginTop: 4 }}>
                  ৳{result.interest.toLocaleString("en-BD", { maximumFractionDigits: 0 })}
                </p>
              </div>
            </div>
          </div>

          <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--navy-light)" }}>
            <p className="label-sm" style={{ marginBottom: 12 }}>Year-by-Year Growth</p>
            <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
              {result.breakdown.map(row => {
                const pct = (row.balance / result.maturity) * 100;
                return (
                  <div key={row.year}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                      <span style={{ fontSize: 13, color: "var(--slate)" }}>Year {row.year}</span>
                      <span style={{ fontSize: 13, fontWeight: 600, color: "var(--text)" }}>
                        ৳{row.balance.toLocaleString("en-BD", { maximumFractionDigits: 0 })}
                      </span>
                    </div>
                    <div style={{ background: "var(--navy)", borderRadius: 4, height: 6 }}>
                      <div style={{
                        background: "linear-gradient(90deg, var(--gold), var(--teal))",
                        width: `${pct}%`, height: 6, borderRadius: 4, transition: "width 0.5s"
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </>
      )}
    </div>
  );
}