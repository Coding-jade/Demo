import { useState } from "react";

export default function CustomerModal({ customers = [], onSelect, onClose }) {
  const [search, setSearch] = useState("");
  const list = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  return (
    <div className="modal-backdrop">
      <div className="edit-item-modal">
        <div className="edit-modal-head">
          <strong>Select Customer</strong>
          <button type="button" className="modal-cancel" onClick={onClose}>
            Close
          </button>
        </div>
        <input
          type="text"
          placeholder="Search name or phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div style={{ maxHeight: 220, overflowY: "auto" }}>
          {list.length === 0 ? (
            <div className="empty-history">No customers found.</div>
          ) : (
            list.map((c) => (
              <button
                key={c.id}
                type="button"
                className="item-list-btn-row"
                style={{ gridTemplateColumns: "2fr 1fr" }}
                onClick={() => onSelect(c)}
              >
                <div>
                  <strong>{c.name}</strong>
                  <small className="muted-sub">{c.phone}</small>
                </div>
                <strong
                  className={
                    c.balance > 0
                      ? "due-text text-right"
                      : "paid-text text-right"
                  }
                >
                  ${c.balance.toFixed(2)}
                </strong>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
