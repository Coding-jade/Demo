import { useState } from "react";
import ReceiptList from "./ReceiptList";

export function ReceiveItems({ items, onBack, onSaveReceive }) {
  const [search, setSearch] = useState("");
  const [supplier, setSupplier] = useState("Main Wholesale");
  const [receiveCart, setReceiveCart] = useState([]);
  const [editingCell, setEditingCell] = useState(null);

  const totalCost = receiveCart.reduce((sum, i) => sum + i.qty * i.cost, 0);

  const addItem = (prod) => {
    setReceiveCart((prev) => {
      const found = prev.find((i) => i.id === prod.id);
      if (found)
        return prev.map((i) =>
          i.id === prod.id ? { ...i, qty: i.qty + 1 } : i,
        );
      return [
        ...prev,
        {
          id: prod.id,
          name: prod.name,
          qty: 1,
          cost: prod.cost || Math.max(1, Number((prod.price * 0.6).toFixed(2))),
        },
      ];
    });
    setSearch("");
  };

  const updateQty = (id, delta) => {
    setReceiveCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const num = parseFloat(editingCell.value);
    if (!isNaN(num) && num > 0) {
      setReceiveCart((prev) =>
        prev.map((item) => {
          if (item.id !== editingCell.id) return item;
          if (editingCell.field === "qty") return { ...item, qty: num };
          if (editingCell.field === "cost") return { ...item, cost: num };
          if (editingCell.field === "ext")
            return { ...item, cost: Number((num / item.qty).toFixed(4)) };
          return item;
        }),
      );
    }
    setEditingCell(null);
  };

  const renderEdit = (item, field, val) => {
    if (editingCell?.id === item.id && editingCell?.field === field) {
      return (
        <input
          type="number"
          className="inline-num-input"
          autoFocus
          value={editingCell.value}
          onChange={(e) =>
            setEditingCell({ ...editingCell, value: e.target.value })
          }
          onBlur={commitEdit}
          onKeyDown={(e) => {
            if (e.key === "Enter") commitEdit();
            if (e.key === "Escape") setEditingCell(null);
          }}
        />
      );
    }
    return val;
  };

  const results = search.trim()
    ? items.filter((i) => i.name.toLowerCase().includes(search.toLowerCase()))
    : [];

  return (
    <div className="app-wrapper">
      <div className="phone-frame">
        <header className="top-bar">
          <button className="icon-btn" onClick={onBack}>
            ←
          </button>
          <div className="sale-search-box">
            <input
              type="text"
              className="sale-search-input"
              placeholder="Search item to receive..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {results.length > 0 && (
              <div className="search-dropdown">
                {results.map((p) => (
                  <button
                    key={p.id}
                    className="search-result-item"
                    onClick={() => addItem(p)}
                  >
                    <span>
                      {p.name} <small>({p.stock} in stock)</small>
                    </span>
                    <strong>+ Add</strong>
                  </button>
                ))}
              </div>
            )}
          </div>
          <select
            className="supplier-select"
            value={supplier}
            onChange={(e) => setSupplier(e.target.value)}
          >
            <option>Main Wholesale</option>
            <option>Hargeisa Traders</option>
            <option>Direct Import</option>
          </select>
        </header>

        <div className="receipt-header">
          <span className="col-name">item name</span>
          <span className="col-qty">Qty</span>
          <span className="col-price">cost</span>
          <span className="col-ext">Ext cost</span>
        </div>

        <div className="receipt-body">
          {receiveCart.length === 0 ? (
            <div className="empty-cart-hint">
              <p>
                Select items received from <strong>{supplier}</strong>
              </p>
              <div className="quick-pills">
                {items.map((item) => (
                  <button
                    key={item.id}
                    className="quick-pill-btn"
                    onClick={() => addItem(item)}
                  >
                    + {item.name}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            receiveCart.map((item) => (
              <div key={item.id} className="receipt-row">
                <div className="receipt-row-top">
                  <span className="col-name font-bold">{item.name}</span>
                  <span
                    className="col-qty editable-num"
                    onDoubleClick={() =>
                      setEditingCell({
                        id: item.id,
                        field: "qty",
                        value: String(item.qty),
                      })
                    }
                  >
                    {renderEdit(item, "qty", item.qty)}
                  </span>
                  <span
                    className="col-price editable-num"
                    onDoubleClick={() =>
                      setEditingCell({
                        id: item.id,
                        field: "cost",
                        value: String(item.cost),
                      })
                    }
                  >
                    {renderEdit(item, "cost", Number(item.cost.toFixed(2)))}
                  </span>
                  <span
                    className="col-ext font-bold editable-num"
                    onDoubleClick={() =>
                      setEditingCell({
                        id: item.id,
                        field: "ext",
                        value: String((item.qty * item.cost).toFixed(2)),
                      })
                    }
                  >
                    {renderEdit(
                      item,
                      "ext",
                      Number((item.qty * item.cost).toFixed(2)),
                    )}
                  </span>
                </div>
                <div className="receipt-row-controls">
                  <span className="edit-tip">Double-tap number to edit</span>
                  <button
                    className="qty-step-btn"
                    onClick={() => updateQty(item.id, 1)}
                  >
                    +
                  </button>
                  <button
                    className="qty-step-btn"
                    onClick={() => updateQty(item.id, -1)}
                  >
                    -
                  </button>
                  <button
                    className="remove-line-btn"
                    onClick={() =>
                      setReceiveCart((p) => p.filter((i) => i.id !== item.id))
                    }
                  >
                    remove
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        <div className="sale-footer">
          <div className="total-line">
            <span>Total receive cost</span>
            <strong>{totalCost.toFixed(2)}</strong>
          </div>
          <div
            className="bottom-action-row"
            style={{ gridTemplateColumns: "1fr 1fr" }}
          >
            <button className="cancel-btn" onClick={onBack}>
              Cancel
            </button>
            <button
              className="save-btn"
              disabled={receiveCart.length === 0}
              onClick={() => onSaveReceive(receiveCart, totalCost, supplier)}
            >
              Confirm Stock In
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export function RestockItems({ items, onBack, onQuickRestock }) {
  const [search, setSearch] = useState("");
  const [amounts, setAmounts] = useState({});
  const [confirmItem, setConfirmItem] = useState(null);

  const sorted = [...items]
    .filter(
      (i) =>
        i.type !== "service" &&
        i.name.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => a.stock - b.stock);

  const handleConfirm = () => {
    if (!confirmItem) return;
    onQuickRestock(confirmItem.item, confirmItem.qtyToAdd);
    setConfirmItem(null);
  };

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
            placeholder="Search low stock..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </header>

        <div className="history-title-bar">
          Re-stock Items (Low Stock First)
        </div>
        <div className="receipt-body">
          {sorted.map((item) => {
            const addVal = amounts[item.id] ?? 10;
            const isLow = item.stock <= (item.reorder ?? 10);
            return (
              <div key={item.id} className="restock-card">
                <div>
                  <strong>{item.name}</strong>
                  <div className="restock-meta">
                    <div className={isLow ? "stock-pill low" : "stock-pill ok"}>
                      {item.stock} in stock
                    </div>
                    <small>{item.category}</small>
                  </div>
                </div>
                <div className="restock-controls">
                  <input
                    type="number"
                    className="inline-num-input"
                    value={addVal}
                    onChange={(e) =>
                      setAmounts({
                        ...amounts,
                        [item.id]: Number(e.target.value),
                      })
                    }
                  />
                  <button
                    className="quick-add-stock-btn"
                    onClick={() => {
                      if (addVal > 0)
                        setConfirmItem({ item, qtyToAdd: addVal });
                    }}
                  >
                    + Add
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {/* CONFIRMATION MODAL */}
        {confirmItem && (
          <div className="modal-backdrop">
            <div
              className="edit-item-modal"
              style={{ textAlign: "center", gap: 12 }}
            >
              <div className="form-section-title">Confirm Re-stock</div>
              <p style={{ fontSize: 14, color: "var(--secondary)" }}>
                Are you sure you want to add{" "}
                <strong>+{confirmItem.qtyToAdd} pcs</strong> to{" "}
                <strong>{confirmItem.item.name}</strong>?
              </p>
              <div className="margin-preview-bar">
                <div>
                  New Stock:{" "}
                  <strong>
                    {confirmItem.item.stock + confirmItem.qtyToAdd} pcs
                  </strong>
                </div>
                <div>
                  Est. Cost:{" "}
                  <strong>
                    $
                    {(
                      confirmItem.qtyToAdd * (confirmItem.item.cost || 0)
                    ).toFixed(2)}
                  </strong>
                </div>
              </div>
              <div className="modal-btns">
                <button
                  className="modal-cancel"
                  onClick={() => setConfirmItem(null)}
                >
                  Cancel
                </button>
                <button className="modal-ok" onClick={handleConfirm}>
                  Yes, Re-stock
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export function ReceiveHistory({ history, activeTab, onTabChange, onBack }) {
  const formatted = history.map((h) => ({
    ...h,
    items: h.items.map((i) => ({ ...i, price: i.cost })),
  }));
  return (
    <ReceiptList
      title="Receive history"
      mode="sales"
      receipts={formatted}
      activeTab={activeTab}
      onTabChange={onTabChange}
      onBack={onBack}
    />
  );
}
