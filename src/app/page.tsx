"use client";
import { useState } from "react";
import FDRCalculator from "./components/FDRCalculator";
import LoanCalculator from "./components/LoanCalculator";
import DPSCalculator from "./components/DPSCalculator";
import CombinedCalculator from "./components/CombinedCalculator";

const tabs = [
  { id: "fdr",      label: "FDR",      icon: "📈", sub: "Fixed Deposit"  },
  { id: "loan",     label: "Loan",     icon: "🏦", sub: "EMI Calculator" },
  { id: "dps",      label: "DPS",      icon: "💰", sub: "Monthly Savings"},
  { id: "combined", label: "Combined", icon: "⚖️", sub: "Profit / Loss"  },
];

export default function Home() {
  const [active, setActive] = useState("fdr");

  return (
    <div style={{ minHeight: "100vh", background: "var(--navy)" }}>
      <header style={{
        background: "linear-gradient(180deg, var(--navy-mid) 0%, var(--navy) 100%)",
        borderBottom: "1px solid var(--navy-light)",
        padding: "24px 20px 0",
      }}>
        <div style={{ maxWidth: 520, margin: "0 auto" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 24 }}>
            <div style={{
              width: 36, height: 36, borderRadius: 8,
              background: "linear-gradient(135deg, var(--gold), var(--gold-light))",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 18, fontWeight: 800, color: "var(--navy)",
            }}>₳</div>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: "var(--text)", lineHeight: 1 }}>FinApp</h1>
              <p style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>Financial Calculator</p>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr 1fr", gap: 4 }}>
            {tabs.map(tab => (
              <button
                key={tab.id}
                onClick={() => setActive(tab.id)}
                className={active === tab.id ? "tab-active" : ""}
                style={{
                  border: "none", cursor: "pointer", padding: "10px 6px",
                  borderRadius: "8px 8px 0 0",
                  background: active === tab.id ? undefined : "transparent",
                  color: active === tab.id ? undefined : "var(--muted)",
                  transition: "all 0.2s",
                }}
              >
                <div style={{ fontSize: 16 }}>{tab.icon}</div>
                <div style={{ fontSize: 12, fontWeight: active === tab.id ? 700 : 500, marginTop: 2 }}>{tab.label}</div>
                <div style={{ fontSize: 9, opacity: 0.7, marginTop: 1 }}>{tab.sub}</div>
              </button>
            ))}
          </div>
        </div>
      </header>

      <main style={{ maxWidth: 520, margin: "0 auto", padding: "20px 16px 40px" }}>
        {active === "fdr"      && <FDRCalculator />}
        {active === "loan"     && <LoanCalculator />}
        {active === "dps"      && <DPSCalculator />}
        {active === "combined" && <CombinedCalculator />}
      </main>

      <footer style={{ textAlign: "center", paddingBottom: 24, color: "var(--muted)", fontSize: 12 }}>
        FinApp · For guidance only · Always verify with your bank
      </footer>
    </div>
  );
}