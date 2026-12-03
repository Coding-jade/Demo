import { useState } from "react";

export default function ItemList({
  items,
  setItems,
  categories,
  activeTab,
  onTabChange,
  onBack,
}) {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [edit, setEdit] = useState(null);
  const cat0 = categories[0]?.name || "General";
  const [form, setForm] = useState({
    name: "",
    sku: "",
    category: cat0,
    cost: "",
    price: "",
    stock: "",
    reorder: "5",
  });

  const filtered = items.filter((i) =>
    [i.name, i.category, i.sku || ""].some((v) =>
      v.toLowerCase().includes(search.toLowerCase()),
    ),
  );

  const margin = (c, p) =>
    Number(p) > 0
      ? Math.round(((Number(p) - Number(c || 0)) / Number(p)) * 100)
      : 0;

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setItems((prev) => [
      {
        id: Date.now(),
        name: form.name.trim(),
        sku: form.sku.trim() || "SKU-" + Math.floor(100 + Math.random() * 900),
        category: form.category,
        cost: Number(form.cost) || 0,
        price: Number(form.price) || 0,
        stock: parseInt(form.stock, 10) || 0,
        reorder: parseInt(form.reorder, 10) || 5,
      },
      ...prev,
    ]);
    setForm({
      name: "",
      sku: "",
      category: cat0,
      cost: "",
      price: "",
      stock: "",
      reorder: "5",
    });
    setShowAdd(false);
  };

  const handleUpdate = (e) => {
    e.preventDefault();
    if (!edit?.name.trim()) return;
    setItems((prev) =>
      prev.map((i) =>
        i.id === edit.id
          ? {
              ...edit,
              cost: Number(edit.cost) || 0,
              price: Number(edit.price) || 0,
              stock: parseInt(edit.stock, 10) || 0,
              reorder: parseInt(edit.reorder, 10) || 5,
            }
          : i,
      ),
    );
    setEdit(null);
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
            placeholder="Search name, SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            className="add-top-btn"
            onClick={() => {
              setShowAdd(!showAdd);
              setEdit(null);
            }}
          >
            {showAdd ? "Close" : "+ New"}
          </button>
        </header>

        {showAdd && (
          <form className="quick-form-box" onSubmit={handleAdd}>
            <div className="form-section-title">New Inventory Item</div>
            <div
              className="quick-form-row"
              style={{ gridTemplateColumns: "1.6fr 1fr" }}
            >
              <input
                type="text"
                placeholder="Item name *"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
              <input
                type="text"
                placeholder="SKU"
                value={form.sku}
                onChange={(e) => setForm({ ...form, sku: e.target.value })}
              />
            </div>
            <select
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
            <div
              className="quick-form-row"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <input
                type="number"
                step="0.01"
                placeholder="Cost ($)"
                value={form.cost}
                onChange={(e) => setForm({ ...form, cost: e.target.value })}
                required
              />
              <input
                type="number"
                step="0.01"
                placeholder="Sell Price ($)"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
            </div>
            <div
              className="quick-form-row"
              style={{ gridTemplateColumns: "1fr 1fr" }}
            >
              <input
                type="number"
                placeholder="Initial Qty"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Low Alert At"
                value={form.reorder}
                onChange={(e) => setForm({ ...form, reorder: e.target.value })}
              />
            </div>
            <div className="margin-preview-bar">
              <span>
                Profit:{" "}
                <strong>
                  $
                  {Math.max(
                    0,
                    (Number(form.price) || 0) - (Number(form.cost) || 0),
                  ).toFixed(2)}
                </strong>
              </span>
              <span>
                Margin: <strong>{margin(form.cost, form.price)}%</strong>
              </span>
            </div>
            <button
              type="submit"
              className="save-btn"
              style={{ width: "100%" }}
            >
              Save Item
            </button>
          </form>
        )}

        <div
          className="history-table-head"
          style={{ gridTemplateColumns: "2fr 0.7fr 1fr" }}
        >
          <span>item (tap to edit)</span>
          <span className="text-center">stock</span>
          <span className="text-right">price / cost</span>
        </div>

        <div className="receipt-body">
          {filtered.map((item) => (
            <button
              key={item.id}
              className="item-list-btn-row"
              onClick={() => {
                setEdit({ ...item });
                setShowAdd(false);
              }}
            >
              <div>
                <strong>{item.name}</strong>
                <small className="muted-sub">
                  {item.category} {item.sku ? "• " + item.sku : ""}
                </small>
              </div>
              <span
                className={
                  item.stock <= (item.reorder ?? 10)
                    ? "stock-pill low"
                    : "stock-pill ok"
                }
              >
                {item.stock}
              </span>
              <div className="text-right">
                <strong>${Number(item.price).toFixed(2)}</strong>
                <small className="muted-sub">
                  cost ${Number(item.cost || 0).toFixed(2)}
                </small>
              </div>
            </button>
          ))}
        </div>

        {edit && (
          <div className="modal-backdrop">
            <form className="edit-item-modal" onSubmit={handleUpdate}>
              <div className="edit-modal-head">
                <strong>Edit Item</strong>
                <button
                  type="button"
                  className="remove-line-btn"
                  onClick={() => {
                    setItems((p) => p.filter((i) => i.id !== edit.id));
                    setEdit(null);
                  }}
                >
                  Delete
                </button>
              </div>
              <input
                type="text"
                value={edit.name}
                onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                required
              />
              <div
                className="quick-form-row"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <input
                  type="text"
                  placeholder="SKU"
                  value={edit.sku || ""}
                  onChange={(e) => setEdit({ ...edit, sku: e.target.value })}
                />
                <select
                  value={edit.category}
                  onChange={(e) =>
                    setEdit({ ...edit, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div
                className="quick-form-row"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <label className="field-mini-label">
                  Cost ($)
                  <input
                    type="number"
                    step="0.01"
                    value={edit.cost ?? 0}
                    onChange={(e) => setEdit({ ...edit, cost: e.target.value })}
                  />
                </label>
                <label className="field-mini-label">
                  Sell ($)
                  <input
                    type="number"
                    step="0.01"
                    value={edit.price}
                    onChange={(e) =>
                      setEdit({ ...edit, price: e.target.value })
                    }
                  />
                </label>
              </div>
              <div
                className="quick-form-row"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <label className="field-mini-label">
                  Stock
                  <input
                    type="number"
                    value={edit.stock}
                    onChange={(e) =>
                      setEdit({ ...edit, stock: e.target.value })
                    }
                  />
                </label>
                <label className="field-mini-label">
                  Alert At
                  <input
                    type="number"
                    value={edit.reorder ?? 5}
                    onChange={(e) =>
                      setEdit({ ...edit, reorder: e.target.value })
                    }
                  />
                </label>
              </div>
              <div className="margin-preview-bar">
                <span>
                  Margin: <strong>{margin(edit.cost, edit.price)}%</strong>
                </span>
                <span>
                  Worth:{" "}
                  <strong>
                    $
                    {(
                      (Number(edit.cost) || 0) * (parseInt(edit.stock, 10) || 0)
                    ).toFixed(2)}
                  </strong>
                </span>
              </div>
              <div className="modal-btns">
                <button
                  type="button"
                  className="modal-cancel"
                  onClick={() => setEdit(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-ok">
                  Update
                </button>
              </div>
            </form>
          </div>
        )}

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
