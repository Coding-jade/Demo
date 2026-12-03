import { useState } from "react";

export default function ReportsScreen({
  items,
  salesHistory,
  receiveHistory,
  customers,
  activeTab,
  onTabSwitch,
}) {
  const [reportView, setReportView] = useState("general");

  // --- GENERAL REPORT METRICS ---
  const grossRevenue = salesHistory.reduce((s, r) => s + r.total, 0);
  const cogs = salesHistory.reduce((sum, sale) => {
    const saleCost = sale.items.reduce((s, line) => {
      const inv = items.find((x) => x.id === line.id);
      return s + line.qty * (inv?.cost ?? line.price * 0.6);
    }, 0);
    return sum + saleCost;
  }, 0);

  const netProfit = grossRevenue - cogs;
  const marginPct =
    grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;

  const inventoryCostWorth = items.reduce(
    (s, i) => s + i.stock * (i.cost || 0),
    0,
  );
  const inventoryRetailWorth = items.reduce((s, i) => s + i.stock * i.price, 0);
  const totalUnits = items.reduce((s, i) => s + i.stock, 0);
  const lowStockCount = items.filter(
    (i) => i.stock <= (i.reorder ?? 10),
  ).length;

  // --- CASH FLOW METRICS ---
  const methodTotals = { Cash: 0, Zaad: 0, Edahab: 0, Account: 0 };
  salesHistory.forEach((sale) => {
    const m = sale.method || "Cash";
    if (m.includes("+")) {
      const parts = m.split("+").map((x) => x.trim());
      const splitAmt = sale.total / parts.length;
      parts.forEach((p) => {
        methodTotals[p] = (methodTotals[p] || 0) + splitAmt;
      });
    } else {
      methodTotals[m] = (methodTotals[m] || 0) + sale.total;
    }
  });

  const cashIn = methodTotals.Cash + methodTotals.Zaad + methodTotals.Edahab;
  const cashOut = receiveHistory.reduce((s, r) => s + r.total, 0);
  const netCashFlow = cashIn - cashOut;
  const receivables = customers.reduce((s, c) => s + (c.balance || 0), 0);

  return (
    <div className="app-wrapper">
      <div className="phone-frame">
        <header className="top-bar" style={{ justifyContent: "space-between" }}>
          <div className="header-title-text">Reports</div>
          <div className="badge online">Live Data</div>
        </header>

        {/* SEGMENTED SWITCHER: General Report | Cash Flow */}
        <div className="report-switch-bar">
          <button
            className={reportView === "general" ? "rep-tab active" : "rep-tab"}
            onClick={() => setReportView("general")}
          >
            General Report
          </button>
          <button
            className={reportView === "cashflow" ? "rep-tab active" : "rep-tab"}
            onClick={() => setReportView("cashflow")}
          >
            Cash Flow
          </button>
        </div>

        <main className="main-content">
          {reportView === "general" ? (
            <>
              {/* HERO PROFIT CARD */}
              <div className="rep-hero-card">
                <div className="rep-hero-label">
                  Gross Profit ({marginPct}% Margin)
                </div>
                <div className="rep-hero-num">${netProfit.toFixed(2)}</div>
                <div className="rep-hero-sub">
                  Revenue: <strong>${grossRevenue.toFixed(2)}</strong> • Cost:{" "}
                  <strong>${cogs.toFixed(2)}</strong>
                </div>
              </div>

              {/* 2x2 KPI GRID */}
              <div className="rep-kpi-grid">
                <div className="rep-kpi-box">
                  <small>Inventory Cost Worth</small>
                  <strong>${inventoryCostWorth.toFixed(2)}</strong>
                </div>
                <div className="rep-kpi-box">
                  <small>Retail Stock Value</small>
                  <strong className="paid-text">
                    ${inventoryRetailWorth.toFixed(2)}
                  </strong>
                </div>
                <div className="rep-kpi-box">
                  <small>Total Units in Stock</small>
                  <strong>{totalUnits} pcs</strong>
                </div>
                <div className="rep-kpi-box">
                  <small>Low Stock Alerts</small>
                  <strong
                    className={lowStockCount > 0 ? "due-text" : "paid-text"}
                  >
                    {lowStockCount} items
                  </strong>
                </div>
              </div>

              {/* STOCK VALUATION BREAKDOWN */}
              <div className="card-panel">
                <div className="form-section-title" style={{ marginBottom: 8 }}>
                  Item Profit & Valuation
                </div>
                {items.map((item) => {
                  const worth = item.stock * (item.cost || 0);
                  const unitProfit = item.price - (item.cost || 0);
                  return (
                    <div key={item.id} className="list-row">
                      <div>
                        <strong>{item.name}</strong>
                        <small>
                          {item.stock} pcs • +${unitProfit.toFixed(2)}/unit
                          profit
                        </small>
                      </div>
                      <strong className="paid-text">${worth.toFixed(2)}</strong>
                    </div>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              {/* NET CASH FLOW HERO CARD */}
              <div className="rep-hero-card">
                <div className="rep-hero-label">Net Cash Flow (In − Out)</div>
                <div className="rep-hero-num">
                  {netCashFlow >= 0 ? "+" : "-"}$
                  {Math.abs(netCashFlow).toFixed(2)}
                </div>
                <div className="rep-hero-sub">
                  Money In: <strong>${cashIn.toFixed(2)}</strong> • Stock
                  Outflow: <strong>${cashOut.toFixed(2)}</strong>
                </div>
              </div>

              {/* INFLOW BY PAYMENT CHANNEL */}
              <div className="card-panel">
                <div className="form-section-title" style={{ marginBottom: 8 }}>
                  Cash In by Channel
                </div>
                {["Cash", "Zaad", "Edahab"].map((ch) => {
                  const amt = methodTotals[ch] || 0;
                  const pct = cashIn > 0 ? Math.round((amt / cashIn) * 100) : 0;
                  return (
                    <div key={ch} className="cf-bar-block">
                      <div className="eod-row">
                        <strong>{ch}</strong>
                        <strong>
                          ${amt.toFixed(2)} ({pct}%)
                        </strong>
                      </div>
                      <div className="cf-track">
                        <div className="cf-fill" style={{ width: pct + "%" }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* OUTFLOW & CREDIT SUMMARY */}
              <div className="card-panel">
                <div className="form-section-title" style={{ marginBottom: 6 }}>
                  Outflows & Customer Credit
                </div>
                <div className="list-row">
                  <div>
                    <strong>Supplier Stock Purchases</strong>
                    <small>{receiveHistory.length} receiving receipts</small>
                  </div>
                  <strong className="due-text">-${cashOut.toFixed(2)}</strong>
                </div>
                <div className="list-row" style={{ borderBottom: "none" }}>
                  <div>
                    <strong>Customer Account Receivables</strong>
                    <small>Unpaid credit balances</small>
                  </div>
                  <strong className="due-text">
                    ${receivables.toFixed(2)}
                  </strong>
                </div>
              </div>
            </>
          )}
        </main>

        <nav className="bottom-nav">
          {["Home", "Reports", "Settings"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "nav-tab active" : "nav-tab"}
              onClick={() => onTabSwitch(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
