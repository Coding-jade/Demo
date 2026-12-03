import { useState } from "react";

export default function EndOfDay({ salesHistory, onBack, onCloseDay }) {
  const [openingFloat, setOpeningFloat] = useState("100");
  const [countedCash, setCountedCash] = useState("");
  const [closed, setClosed] = useState(false);

  const totalSales = salesHistory.reduce((s, r) => s + r.total, 0);
  const byMethod = (m) =>
    salesHistory
      .filter((r) => (r.method || "Cash") === m)
      .reduce((s, r) => s + r.total, 0);

  const expectedCash = (parseFloat(openingFloat) || 0) + byMethod("Cash");
  const actualCash = parseFloat(countedCash) || 0;
  const overShort = actualCash - expectedCash;

  return (
    <div className="app-wrapper">
      <div className="phone-frame">
        <header className="top-bar">
          <button className="icon-btn" onClick={onBack}>
            ←
          </button>
          <span className="header-title-text">End of Day (Z-Out)</span>
        </header>

        <div
          className="receipt-body"
          style={{ display: "flex", flexDirection: "column", gap: 12 }}
        >
          <div className="eod-card">
            <div className="form-section-title">Daily Sales Summary</div>
            <div className="eod-row">
              <span>Total Receipts</span>
              <strong>{salesHistory.length}</strong>
            </div>
            <div className="eod-row">
              <span>Gross Sales</span>
              <strong className="paid-text">${totalSales.toFixed(2)}</strong>
            </div>
          </div>

          <div className="eod-card">
            <div className="form-section-title">Payments Breakdown</div>
            {["Cash", "Zaad", "Edahab", "Account"].map((m) => (
              <div key={m} className="eod-row">
                <span>{m}</span>
                <strong>${byMethod(m).toFixed(2)}</strong>
              </div>
            ))}
          </div>

          <div className="eod-card">
            <div className="form-section-title">Cash Drawer Reconciliation</div>
            <div className="eod-input-row">
              <span>Opening Float ($)</span>
              <input
                type="number"
                className="inline-num-input"
                style={{ width: 80 }}
                value={openingFloat}
                onChange={(e) => setOpeningFloat(e.target.value)}
              />
            </div>
            <div className="eod-row">
              <span>Expected Cash in Drawer</span>
              <strong>${expectedCash.toFixed(2)}</strong>
            </div>
            <div className="eod-input-row">
              <span>Actual Counted Cash ($)</span>
              <input
                type="number"
                className="inline-num-input"
                style={{ width: 80 }}
                placeholder="0.00"
                value={countedCash}
                onChange={(e) => setCountedCash(e.target.value)}
              />
            </div>
            {countedCash !== "" && (
              <div className="eod-row">
                <span>Over / Short</span>
                <strong className={overShort >= 0 ? "paid-text" : "due-text"}>
                  {overShort >= 0 ? "+" : ""}${overShort.toFixed(2)}
                </strong>
              </div>
            )}
          </div>

          {closed && (
            <div
              className="badge online"
              style={{ textAlign: "center", padding: 8 }}
            >
              ✓ End of Day Z-Out Saved
            </div>
          )}
        </div>

        <div className="sale-footer">
          <div
            className="bottom-action-row"
            style={{ gridTemplateColumns: "1fr 1.4fr" }}
          >
            <button className="cancel-btn" onClick={onBack}>
              Back
            </button>
            <button
              className="save-btn"
              onClick={() => {
                setClosed(true);
                if (onCloseDay) onCloseDay();
              }}
            >
              Close Day & Print Z-Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
