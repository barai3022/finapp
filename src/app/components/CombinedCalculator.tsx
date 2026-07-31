"use client";
import { useState } from "react";

export default function CombinedCalculator() {
  const [fdrAmount, setFdrAmount] = useState("1000000");
  const [fdrRate, setFdrRate] = useState("9");
  const [loanPercent, setLoanPercent] = useState("90");
  const [loanRate, setLoanRate] = useState("12");
  const [dpsRate, setDpsRate] = useState("9");
  const [tenure, setTenure] = useState("36");
  const [result, setResult] = useState<null | any>(null);

  const calculate = () => {
    const P1 = parseFloat(fdrAmount);
    const fdrAnnualRate = parseFloat(fdrRate) / 100;
    const loanPct = parseFloat(loanPercent) / 100;
    const loanAnnualRate = parseFloat(loanRate) / 100;
    const dpsAnnualRate = parseFloat(dpsRate) / 100;
    const months = parseFloat(tenure);
    const years = months / 12;
    const n = 4; // quarterly compounding

    // === FDR1 (original) ===
    const fdr1Maturity = P1 * Math.pow(1 + fdrAnnualRate / n, n * years);
    const fdr1Interest = fdr1Maturity - P1;
    const fdr1MonthlyInterest = (P1 * fdrAnnualRate) / 12;

    // === Loan amount ===
    const loanAmount = P1 * loanPct;

    // === FDR2 (re-invested loan amount) ===
    const fdr2Maturity = loanAmount * Math.pow(1 + fdrAnnualRate / n, n * years);
    const fdr2Interest = fdr2Maturity - loanAmount;
    const fdr2MonthlyInterest = (loanAmount * fdrAnnualRate) / 12;

    // === Total monthly FDR income (FDR1 + FDR2) ===
    const totalFdrMonthlyIncome = fdr1MonthlyInterest + fdr2MonthlyInterest;

    // === Loan EMI (reducing balance) ===
    const rMonthly = loanAnnualRate / 12;
    const emi = (loanAmount * rMonthly * Math.pow(1 + rMonthly, months)) /
      (Math.pow(1 + rMonthly, months) - 1);
    const totalLoanPayment = emi * months;
    const totalLoanInterest = totalLoanPayment - loanAmount;

    // === Extra out-of-pocket per month ===
    // EMI - FDR2 interest - FDR1 interest
    const extraPerMonth = emi - fdr2MonthlyInterest - fdr1MonthlyInterest;
    const totalExtraPaid = extraPerMonth * months;

    // === SCENARIO A: With Loan ===
    // Net Profit = FDR1 maturity + FDR2 maturity - total loan repaid
    const scenarioA_wealth = fdr1Maturity + fdr2Maturity - totalLoanPayment;

    // === SCENARIO B: No Loan, put extraPerMonth into DPS ===
    const rDps = dpsAnnualRate / 12;
    const dpsMonthly = extraPerMonth > 0 ? extraPerMonth : 0;
    const dpsMaturity = dpsMonthly > 0
      ? dpsMonthly * ((Math.pow(1 + rDps, months) - 1) / rDps) * (1 + rDps)
      : 0;
    const dpsTotalDeposit = dpsMonthly * months;
    const dpsInterest = dpsMaturity - dpsTotalDeposit;

    // Net Profit = FDR1 maturity + DPS maturity - total DPS deposited
    const scenarioB_wealth = fdr1Maturity + dpsMaturity - dpsTotalDeposit;

    // === Verdict ===
    const difference = scenarioA_wealth - scenarioB_wealth;
    const verdict = difference >= 0 ? "LOAN WINS" : "DPS WINS";

    // === Monthly rows ===
    const monthlyRows = Array.from({ length: months }, (_, i) => i + 1).map(m => {
      const remaining = Math.max(
        0,
        loanAmount * Math.pow(1 + rMonthly, m - 1) -
        emi * ((Math.pow(1 + rMonthly, m - 1) - 1) / rMonthly)
      );
      const loanInterestPortion = remaining * rMonthly;
      const dpsAccumulated = dpsMonthly > 0
        ? dpsMonthly * ((Math.pow(1 + rDps, m) - 1) / rDps) * (1 + rDps)
        : 0;
      return {
        m,
        fdr1Monthly: fdr1MonthlyInterest,
        fdr2Monthly: fdr2MonthlyInterest,
        totalFdrIncome: totalFdrMonthlyIncome,
        emi,
        loanInterestPortion,
        extra: extraPerMonth,
        dpsAccumulated,
      };
    });

    setResult({
      P1, loanAmount,
      fdr1Maturity, fdr1Interest, fdr1MonthlyInterest,
      fdr2Maturity, fdr2Interest, fdr2MonthlyInterest,
      totalFdrMonthlyIncome,
      emi, totalLoanPayment, totalLoanInterest,
      extraPerMonth, totalExtraPaid,
      dpsMaturity, dpsTotalDeposit, dpsInterest, dpsMonthly,
      scenarioA_wealth, scenarioB_wealth,
      verdict, difference,
      months, monthlyRows,
    });
  };

  const fmt = (n: number) => "৳" + Math.round(Math.abs(n)).toLocaleString("en-BD");

  const InfoRow = ({ label, value, color }: { label: string; value: string; color?: string }) => (
    <div style={{
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "8px 0", borderBottom: "1px solid var(--navy-light)",
    }}>
      <span style={{ fontSize: 13, color: "var(--slate)" }}>{label}</span>
      <span style={{ fontSize: 14, fontWeight: 700, color: color || "var(--text)" }}>{value}</span>
    </div>
  );

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── Inputs ── */}
      <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--navy-light)" }}>
        <h2 style={{ color: "var(--gold)", fontSize: 18, fontWeight: 700, marginBottom: 4 }}>
          Combined Strategy
        </h2>
        <p style={{ color: "var(--muted)", fontSize: 13, marginBottom: 16 }}>
          Loan against FDR vs putting same extra cash into DPS
        </p>
        <div style={{ display: "grid", gap: 12 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>FDR Amount (৳)</label>
              <input className="input-field" type="number" value={fdrAmount} onChange={e => setFdrAmount(e.target.value)} />
            </div>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>FDR Rate (%)</label>
              <input className="input-field" type="number" value={fdrRate} onChange={e => setFdrRate(e.target.value)} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Loan % of FDR</label>
              <input className="input-field" type="number" value={loanPercent} onChange={e => setLoanPercent(e.target.value)} />
            </div>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Loan Rate (%)</label>
              <input className="input-field" type="number" value={loanRate} onChange={e => setLoanRate(e.target.value)} />
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>DPS Rate (%)</label>
              <input className="input-field" type="number" value={dpsRate} onChange={e => setDpsRate(e.target.value)} />
            </div>
            <div>
              <label className="label-sm" style={{ display: "block", marginBottom: 6 }}>Tenure (Months)</label>
              <input className="input-field" type="number" value={tenure} onChange={e => setTenure(e.target.value)} />
            </div>
          </div>
          <button className="btn-calc" onClick={calculate}>Analyse Strategy</button>
        </div>
      </div>

      {result && (
        <>
          {/* ── Monthly Cash Flow Summary ── */}
          <div className="result-card">
            <p className="label-sm" style={{ color: "var(--gold)", marginBottom: 12 }}>📊 Monthly Cash Flow</p>
            <InfoRow label="Loan Amount" value={fmt(result.loanAmount)} />
            <InfoRow label="Monthly EMI to pay" value={fmt(result.emi)} color="#f87171" />
            <InfoRow label="FDR1 monthly interest income" value={fmt(result.fdr1MonthlyInterest)} color="var(--teal)" />
            <InfoRow label="FDR2 monthly interest income" value={fmt(result.fdr2MonthlyInterest)} color="var(--teal)" />
            <InfoRow label="Total FDR income (FDR1 + FDR2)" value={fmt(result.totalFdrMonthlyIncome)} color="var(--teal)" />
            <div style={{ marginTop: 12, background: "var(--navy)", borderRadius: 8, padding: "12px 16px" }}>
              <p className="label-sm" style={{ marginBottom: 4 }}>Extra Out-of-Pocket Per Month</p>
              <p style={{ fontSize: 24, fontWeight: 800, color: result.extraPerMonth <= 0 ? "#34d399" : "var(--gold-light)" }}>
                {result.extraPerMonth <= 0 ? "৳0 (FDR covers EMI!)" : fmt(result.extraPerMonth)}
                {result.extraPerMonth > 0 && (
                  <span style={{ fontSize: 13, color: "var(--muted)", fontWeight: 400, marginLeft: 8 }}>/ month</span>
                )}
              </p>
              <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 4 }}>
                = EMI {fmt(result.emi)} − FDR1 {fmt(result.fdr1MonthlyInterest)} − FDR2 {fmt(result.fdr2MonthlyInterest)}
              </p>
            </div>
          </div>

          {/* ── Month-by-Month Comparison Table ── */}
          <div style={{ background: "var(--surface)", borderRadius: 12, padding: 20, border: "1px solid var(--navy-light)" }}>
            <p className="label-sm" style={{ color: "var(--gold)", marginBottom: 4 }}>📋 Month-by-Month Comparison</p>
            <p style={{ color: "var(--muted)", fontSize: 12, marginBottom: 14 }}>
              FDR1 + FDR2 interest offsets EMI — extra is what remains out of pocket
            </p>

            {/* Header */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "40px 1fr 1fr 1fr 1fr 1fr",
              gap: 4, padding: "8px 8px",
              background: "var(--navy)", borderRadius: "8px 8px 0 0",
            }}>
              {["Mo.", "FDR1 Int.", "FDR2 Int.", "Loan EMI", "Extra Paid", "DPS Value"].map(h => (
                <p key={h} style={{
                  fontSize: 10, color: "var(--muted)", fontWeight: 700,
                  textTransform: "uppercase", letterSpacing: "0.04em", textAlign: "right",
                }}>{h}</p>
              ))}
            </div>

            {/* Body */}
            <div style={{
              maxHeight: 360, overflowY: "auto",
              border: "1px solid var(--navy-light)",
              borderTop: "none",
            }}>
              {result.monthlyRows
                .filter((_: any, i: number) => {
                  const m = i + 1;
                  return m <= 6 || m % 6 === 0 || m === result.months;
                })
                .map((row: any) => {
                  const isLast = row.m === result.months;
                  return (
                    <div key={row.m} style={{
                      display: "grid",
                      gridTemplateColumns: "40px 1fr 1fr 1fr 1fr 1fr",
                      gap: 4, padding: "8px 8px",
                      background: isLast
                        ? "var(--navy-mid)"
                        : row.m % 2 === 0 ? "rgba(255,255,255,0.02)" : "transparent",
                      borderBottom: isLast ? "none" : "1px solid var(--navy-light)",
                    }}>
                      <p style={{
                        fontSize: 12, textAlign: "right", fontWeight: isLast ? 700 : 400,
                        color: isLast ? "var(--gold)" : "var(--slate)",
                      }}>
                        {isLast ? `M${row.m}✓` : `M${row.m}`}
                      </p>
                      <p style={{ fontSize: 12, color: "var(--teal)", textAlign: "right", fontWeight: 600 }}>
                        +{fmt(row.fdr1Monthly)}
                      </p>
                      <p style={{ fontSize: 12, color: "var(--teal)", textAlign: "right", fontWeight: 600 }}>
                        +{fmt(row.fdr2Monthly)}
                      </p>
                      <p style={{ fontSize: 12, color: "#f87171", textAlign: "right", fontWeight: 600 }}>
                        -{fmt(row.emi)}
                      </p>
                      <p style={{ fontSize: 12, color: row.extra <= 0 ? "#34d399" : "var(--gold-light)", textAlign: "right", fontWeight: 600 }}>
                        {row.extra <= 0 ? "৳0" : fmt(row.extra)}
                      </p>
                      <p style={{
                        fontSize: 12, color: "var(--slate)", textAlign: "right",
                        fontWeight: isLast ? 700 : 400,
                      }}>
                        {fmt(row.dpsAccumulated)}
                      </p>
                    </div>
                  );
                })}
            </div>

            {/* Footer Totals */}
            <div style={{
              display: "grid",
              gridTemplateColumns: "40px 1fr 1fr 1fr 1fr 1fr",
              gap: 4, padding: "10px 8px",
              background: "var(--navy)",
              borderRadius: "0 0 8px 8px",
              borderTop: "2px solid var(--gold)",
            }}>
              <p style={{ fontSize: 11, color: "var(--muted)", textAlign: "right", fontWeight: 700 }}>Total</p>
              <p style={{ fontSize: 11, color: "var(--teal)", textAlign: "right", fontWeight: 700 }}>
                +{fmt(result.fdr1MonthlyInterest * result.months)}
              </p>
              <p style={{ fontSize: 11, color: "var(--teal)", textAlign: "right", fontWeight: 700 }}>
                +{fmt(result.fdr2MonthlyInterest * result.months)}
              </p>
              <p style={{ fontSize: 11, color: "#f87171", textAlign: "right", fontWeight: 700 }}>
                -{fmt(result.totalLoanPayment)}
              </p>
              <p style={{ fontSize: 11, color: "var(--gold-light)", textAlign: "right", fontWeight: 700 }}>
                {fmt(result.totalExtraPaid)}
              </p>
              <p style={{ fontSize: 11, color: "var(--teal)", textAlign: "right", fontWeight: 700 }}>
                {fmt(result.dpsMaturity)}
              </p>
            </div>
          </div>

          {/* ── Scenario A vs B Cards ── */}
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>

            {/* Option A: Loan */}
            <div style={{
              borderRadius: 12, padding: 16,
              background: result.verdict === "LOAN WINS"
                ? "linear-gradient(135deg, #064e3b, #065f46)"
                : "var(--surface)",
              border: `1px solid ${result.verdict === "LOAN WINS" ? "#34d399" : "var(--navy-light)"}`,
            }}>
              <p style={{
                fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                letterSpacing: "0.08em", marginBottom: 12,
                color: result.verdict === "LOAN WINS" ? "#34d399" : "var(--muted)",
              }}>
                {result.verdict === "LOAN WINS" ? "✅ " : ""}Option A · Loan
              </p>
              <p className="label-sm" style={{ marginBottom: 4 }}>FDR1 Maturity</p>
              <p style={{ color: "var(--gold-light)", fontWeight: 700, marginBottom: 10 }}>
                +{fmt(result.fdr1Maturity)}
              </p>
              <p className="label-sm" style={{ marginBottom: 4 }}>FDR2 Maturity</p>
              <p style={{ color: "var(--gold-light)", fontWeight: 700, marginBottom: 10 }}>
                +{fmt(result.fdr2Maturity)}
              </p>
              <p className="label-sm" style={{ marginBottom: 4 }}>Total Loan Paid</p>
              <p style={{ color: "#f87171", fontWeight: 700, marginBottom: 10 }}>
                -{fmt(result.totalLoanPayment)}
              </p>
              <div style={{ borderTop: "1px solid var(--navy-light)", paddingTop: 10 }}>
                <p className="label-sm" style={{ marginBottom: 4 }}>Net Profit</p>
                <p style={{
                  fontSize: 18, fontWeight: 800,
                  color: result.verdict === "LOAN WINS" ? "#34d399" : "var(--text)",
                }}>
                  {fmt(result.scenarioA_wealth)}
                </p>
              </div>
            </div>

            {/* Option B: DPS */}
            <div style={{
              borderRadius: 12, padding: 16,
              background: result.verdict === "DPS WINS"
                ? "linear-gradient(135deg, #064e3b, #065f46)"
                : "var(--surface)",
              border: `1px solid ${result.verdict === "DPS WINS" ? "#34d399" : "var(--navy-light)"}`,
            }}>
              <p style={{
                fontSize: 11, fontWeight: 700, textTransform: "uppercase",
                letterSpacing: "0.08em", marginBottom: 12,
                color: result.verdict === "DPS WINS" ? "#34d399" : "var(--muted)",
              }}>
                {result.verdict === "DPS WINS" ? "✅ " : ""}Option B · DPS
              </p>
              <p className="label-sm" style={{ marginBottom: 4 }}>FDR1 Maturity</p>
              <p style={{ color: "var(--gold-light)", fontWeight: 700, marginBottom: 10 }}>
                +{fmt(result.fdr1Maturity)}
              </p>
              <p className="label-sm" style={{ marginBottom: 4 }}>DPS Maturity</p>
              <p style={{ color: "var(--gold-light)", fontWeight: 700, marginBottom: 10 }}>
                +{fmt(result.dpsMaturity)}
              </p>
              <p className="label-sm" style={{ marginBottom: 4 }}>Total DPS Deposited</p>
              <p style={{ color: "#f87171", fontWeight: 700, marginBottom: 10 }}>
                -{fmt(result.dpsTotalDeposit)}
              </p>
              <div style={{ borderTop: "1px solid var(--navy-light)", paddingTop: 10 }}>
                <p className="label-sm" style={{ marginBottom: 4 }}>Net Profit</p>
                <p style={{
                  fontSize: 18, fontWeight: 800,
                  color: result.verdict === "DPS WINS" ? "#34d399" : "var(--text)",
                }}>
                  {fmt(result.scenarioB_wealth)}
                </p>
              </div>
            </div>
          </div>

          {/* ── Final Verdict ── */}
          <div style={{
            borderRadius: 12, padding: 24, textAlign: "center",
            background: "linear-gradient(135deg, var(--navy-mid), var(--card))",
            border: "1px solid var(--gold)",
          }}>
            <p className="label-sm" style={{ marginBottom: 8 }}>Final Verdict</p>
            <p style={{ fontSize: 28, fontWeight: 800, color: "var(--gold-light)", marginBottom: 10 }}>
              {result.verdict === "LOAN WINS" ? "✅ Take the Loan" : "✅ Skip Loan, Do DPS"}
            </p>
            <p style={{ color: "var(--slate)", fontSize: 14, marginBottom: 16 }}>
              {result.verdict === "LOAN WINS" ? "Loan strategy" : "DPS strategy"} gives you{" "}
              <span style={{ color: "#34d399", fontWeight: 700 }}>
                {fmt(Math.abs(result.difference))}
              </span>{" "}
              more net profit
            </p>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
              <div style={{ background: "var(--navy)", borderRadius: 8, padding: "10px 14px" }}>
                <p className="label-sm" style={{ marginBottom: 4 }}>With Loan</p>
                <p style={{
                  fontWeight: 700, fontSize: 15,
                  color: result.verdict === "LOAN WINS" ? "#34d399" : "var(--text)",
                }}>
                  {fmt(result.scenarioA_wealth)}
                </p>
              </div>
              <div style={{ background: "var(--navy)", borderRadius: 8, padding: "10px 14px" }}>
                <p className="label-sm" style={{ marginBottom: 4 }}>With DPS</p>
                <p style={{
                  fontWeight: 700, fontSize: 15,
                  color: result.verdict === "DPS WINS" ? "#34d399" : "var(--text)",
                }}>
                  {fmt(result.scenarioB_wealth)}
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}