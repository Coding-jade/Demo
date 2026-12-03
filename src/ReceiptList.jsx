import { useState } from "react";

export default function ReceiptList({
  title,
  mode,
  receipts,
  activeTab,
  onTabChange,
  onBack,
  onUnhold,
}) {
  const [search, setSearch] = useState("");
  const [selectedId, setSelectedId] = useState(null);

  const filtered = receipts.filter(
    (r) =>
      r.date.includes(search) ||
      String(r.total).includes(search) ||
      r.items.some((i) => i.name.toLowerCase().includes(search.toLowerCase())),
  );

  const selected = receipts.find((r) => r.id === selectedId) || null;
  const totalQty = (list) => list.reduce((sum, i) => sum + i.qty, 0);

  return (
    <div className="app-wrapper">
      <div className="phone-frame">
        <header className="top-bar">
          <button className="icon-btn" onClick={onBack}>
            ←
          </button>
          <input
            type="text"
            className="search-input"
            placeholder="Search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </header>

        <div className="history-wrapper">
          {!selected ? (
            <>
              <div className="history-title-bar">{title}</div>
              <div className="history-table-head">
                <span>date</span>
                <span className="text-center">items</span>
                <span className="text-right">amount</span>
              </div>
              <div className="history-list-body">
                {filtered.length === 0 ? (
                  <p className="empty-history">No records found.</p>
                ) : (
                  filtered.map((rec) => (
                    <button
                      key={rec.id}
                      className="history-row"
                      onClick={() => setSelectedId(rec.id)}
                    >
                      <span>{rec.date}</span>
                      <span className="text-center">{totalQty(rec.items)}</span>
                      <span className="text-right font-bold">
                        {Number(rec.total.toFixed(2))}
                      </span>
                    </button>
                  ))
                )}
              </div>
            </>
          ) : (
            <div className="split-view">
              {/* LEFT NARROW DATE COLUMN */}
              <div className="split-left">
                <div className="split-left-head">date</div>
                <div className="split-left-body">
                  {filtered.map((rec) => (
                    <button
                      key={rec.id}
                      className={
                        rec.id === selected.id
                          ? "split-date-btn active"
                          : "split-date-btn"
                      }
                      onClick={() => setSelectedId(rec.id)}
                    >
                      {rec.date}
                    </button>
                  ))}
                </div>
              </div>

              {/* RIGHT EXPANDED RECEIPT DETAILS */}
              <div className="split-right">
                <div className="split-right-head">
                  <span>item name</span>
                  <span className="text-right">Qty</span>
                  <span className="text-right">price</span>
                  <span className="text-right">Ext price</span>
                </div>

                <div className="split-right-body">
                  {selected.items.map((item, idx) => (
                    <div key={idx} className="split-item-row">
                      <span className="font-bold">{item.name}</span>
                      <span className="text-right">{item.qty}</span>
                      <span className="text-right">{item.price}</span>
                      <span className="text-right font-bold">
                        {Number((item.qty * item.price).toFixed(2))}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="split-footer">
                  <div className="split-total-row">
                    <span>Total amount</span>
                    <strong>{Number(selected.total.toFixed(2))}</strong>
                  </div>
                  <div className="split-action-btns">
                    <button
                      className="cancel-btn"
                      onClick={() => setSelectedId(null)}
                    >
                      Cancel
                    </button>
                    {mode === "hold" ? (
                      <button
                        className="save-btn"
                        onClick={() => onUnhold(selected)}
                      >
                        Unhold
                      </button>
                    ) : (
                      <button className="return-demo-btn" onClick={() => {}}>
                        Return
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <nav className="bottom-nav">
          {["Home", "Reports", "Settings"].map((tab) => (
            <button
              key={tab}
              className={activeTab === tab ? "nav-tab active" : "nav-tab"}
              onClick={() => onTabChange(tab)}
            >
              {tab}
            </button>
          ))}
        </nav>
      </div>
    </div>
  );
}
