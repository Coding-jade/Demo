import { useState } from "react";
import MethodModal from "./MethodModal";
import CustomerModal from "./CustomerModal";

export default function MakeSale({
  items,
  customers,
  cart,
  setCart,
  onBack,
  onHold,
  onSave,
}) {
  const [saleSearch, setSaleSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [showCustModal, setShowCustModal] = useState(false);
  const [showMethodModal, setShowMethodModal] = useState(false);
  const [payments, setPayments] = useState([]);
  const [editingCell, setEditingCell] = useState(null);

  const totalAmount = cart.reduce(
    (sum, item) => sum + item.qty * item.price,
    0,
  );
  const paidAmount = payments.reduce((sum, p) => sum + p.amount, 0);
  const amountDue = Math.max(0, totalAmount - paidAmount);

  const addToCart = (product) => {
    setCart((prev) => {
      const found = prev.find((i) => i.id === product.id);
      if (found)
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: i.qty + 1 } : i,
        );
      return [
        ...prev,
        { id: product.id, name: product.name, qty: 1, price: product.price },
      ];
    });
    setSaleSearch("");
  };

  const updateCartQty = (id, delta) => {
    setCart((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0),
    );
  };

  const startEditing = (item, field) => {
    const val =
      field === "qty"
        ? item.qty
        : field === "price"
          ? item.price
          : Number((item.qty * item.price).toFixed(2));
    setEditingCell({ id: item.id, field, value: String(val) });
  };

  const commitEdit = () => {
    if (!editingCell) return;
    const num = parseFloat(editingCell.value);
    if (!isNaN(num) && num > 0) {
      setCart((prev) =>
        prev.map((item) => {
          if (item.id !== editingCell.id) return item;
          if (editingCell.field === "qty") return { ...item, qty: num };
          if (editingCell.field === "price") return { ...item, price: num };
          if (editingCell.field === "ext")
            return { ...item, price: Number((num / item.qty).toFixed(4)) };
          return item;
        }),
      );
    }
    setEditingCell(null);
  };

  const renderEditable = (item, field, displayValue) => {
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
    return displayValue;
  };

  const methodSummary = payments.map((p) => p.method).join(" + ");
  const searchResults = saleSearch.trim()
    ? items.filter((i) =>
        i.name.toLowerCase().includes(saleSearch.toLowerCase()),
      )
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
              placeholder="Search"
              value={saleSearch}
              onChange={(e) => setSaleSearch(e.target.value)}
            />
            <button
              className="scan-btn"
              onClick={() =>
                addToCart(items[Math.floor(Math.random() * items.length)])
              }
            >
              📷
            </button>
            {searchResults.length > 0 && (
              <div className="search-dropdown">
                {searchResults.map((prod) => (
                  <button
                    key={prod.id}
                    className="search-result-item"
                    onClick={() => addToCart(prod)}
                  >
                    <div>
                      {prod.name} (
                      {prod.type === "service"
                        ? "Food/Service"
                        : prod.stock + " left"}
                      )
                    </div>
                    <strong>${prod.price.toFixed(2)}</strong>
                  </button>
                ))}
              </div>
            )}
          </div>
          <button
            className={
              selectedCustomer ? "icon-btn customer-active" : "icon-btn"
            }
            onClick={() => setShowCustModal(true)}
          >
            👤
          </button>
        </header>

        {selectedCustomer && (
          <div className="customer-banner">
            <div>
              👤 <strong>{selectedCustomer.name}</strong> (Due: $
              {selectedCustomer.balance.toFixed(2)})
            </div>
            <button
              className="clear-btn"
              onClick={() => {
                setSelectedCustomer(null);
                setPayments((p) => p.filter((x) => x.method !== "Account"));
              }}
            >
              Remove
            </button>
          </div>
        )}

        <div className="receipt-header">
          <div className="col-name">item name</div>
          <div className="col-qty">Qty</div>
          <div className="col-price">price</div>
          <div className="col-ext">Ext price</div>
        </div>

        <div className="receipt-body">
          {cart.length === 0 ? (
            <div className="empty-cart-hint">
              <p>No items added yet.</p>
              <div className="quick-pills">
                {items.map((item) => (
                  <button
                    key={item.id}
                    className="quick-pill-btn"
                    onClick={() => addToCart(item)}
                  >
                    + {item.name} (${item.price})
                  </button>
                ))}
              </div>
            </div>
          ) : (
            cart.map((item) => (
              <div key={item.id} className="receipt-row">
                <div className="receipt-row-top">
                  <div className="col-name font-bold">{item.name}</div>
                  <div
                    className="col-qty editable-num"
                    onDoubleClick={() => startEditing(item, "qty")}
                  >
                    {renderEditable(item, "qty", item.qty)}
                  </div>
                  <div
                    className="col-price editable-num"
                    onDoubleClick={() => startEditing(item, "price")}
                  >
                    {renderEditable(
                      item,
                      "price",
                      Number(item.price.toFixed(2)),
                    )}
                  </div>
                  <div
                    className="col-ext font-bold editable-num"
                    onDoubleClick={() => startEditing(item, "ext")}
                  >
                    {renderEditable(
                      item,
                      "ext",
                      Number((item.qty * item.price).toFixed(2)),
                    )}
                  </div>
                </div>
                <div className="receipt-row-controls">
                  <div className="edit-tip">Double-tap number to edit</div>
                  <button
                    className="qty-step-btn"
                    onClick={() => updateCartQty(item.id, 1)}
                  >
                    +
                  </button>
                  <button
                    className="qty-step-btn"
                    onClick={() => updateCartQty(item.id, -1)}
                  >
                    -
                  </button>
                  <button
                    className="remove-line-btn"
                    onClick={() =>
                      setCart((p) => p.filter((i) => i.id !== item.id))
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
            <div>Total amount</div>
            <strong>{totalAmount.toFixed(2)}</strong>
          </div>
          {payments.length > 0 && (
            <div className="split-pay-pills">
              {payments.map((p) => (
                <div key={p.id} className="pay-chip">
                  {p.method}: <strong>${p.amount.toFixed(2)}</strong>
                  <button
                    type="button"
                    onClick={() =>
                      setPayments((prev) => prev.filter((x) => x.id !== p.id))
                    }
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <div className="method-due-row">
            <button
              className="method-btn"
              disabled={cart.length === 0}
              onClick={() => setShowMethodModal(true)}
            >
              Method {methodSummary ? "(" + methodSummary + ")" : ""}
            </button>
            <div className="amount-due-box">
              <small>Amount Due</small>
              <strong>{amountDue.toFixed(2)}</strong>
            </div>
          </div>
          <div className="bottom-action-row">
            <button
              className="hold-btn"
              disabled={cart.length === 0}
              onClick={() => {
                onHold(totalAmount);
                setPayments([]);
              }}
            >
              Put on Hold
            </button>
            <button
              className="cancel-btn"
              onClick={() => {
                setCart([]);
                setPayments([]);
                onBack();
              }}
            >
              Cancel
            </button>
            <button
              className="save-btn"
              disabled={cart.length === 0 || amountDue > 0.009}
              onClick={() => {
                const accAmt = payments
                  .filter((p) => p.method === "Account")
                  .reduce((s, p) => s + p.amount, 0);
                onSave(
                  totalAmount,
                  methodSummary || "Cash",
                  selectedCustomer?.id || null,
                  accAmt,
                );
                setPayments([]);
              }}
            >
              Save
            </button>
          </div>
        </div>

        {showCustModal && (
          <CustomerModal
            customers={customers}
            onSelect={(c) => {
              setSelectedCustomer(c);
              setShowCustModal(false);
            }}
            onClose={() => setShowCustModal(false)}
          />
        )}

        {showMethodModal && (
          <MethodModal
            amountDue={amountDue}
            selectedCustomer={selectedCustomer}
            payments={payments}
            onAddPayment={(method, amount) =>
              setPayments((prev) => [
                ...prev,
                { id: Date.now(), method, amount },
              ])
            }
            onClose={() => setShowMethodModal(false)}
          />
        )}
      </div>
    </div>
  );
}
