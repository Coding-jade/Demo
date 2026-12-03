import { useState } from "react";

export function ItemList({
  items,
  setItems,
  categories,
  activeTab,
  onTabChange,
  onBack,
}) {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: "",
    category: categories[0]?.name || "General",
    price: "",
    stock: "",
  });

  const filtered = items.filter(
    (i) =>
      i.name.toLowerCase().includes(search.toLowerCase()) ||
      i.category.toLowerCase().includes(search.toLowerCase()),
  );

  const handleAdd = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setItems((prev) => [
      {
        id: Date.now(),
        name: form.name.trim(),
        category: form.category,
        price: parseFloat(form.price) || 0,
        stock: parseInt(form.stock, 10) || 0,
      },
      ...prev,
    ]);
    setForm({
      name: "",
      category: categories[0]?.name || "General",
      price: "",
      stock: "",
    });
    setShowAdd(false);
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
            placeholder="Search items..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="add-top-btn" onClick={() => setShowAdd(!showAdd)}>
            + New
          </button>
        </header>

        {showAdd && (
          <form className="quick-form-box" onSubmit={handleAdd}>
            <input
              type="text"
              placeholder="Item name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div className="quick-form-row">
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
              <input
                type="number"
                placeholder="Price"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                required
              />
              <input
                type="number"
                placeholder="Qty"
                value={form.stock}
                onChange={(e) => setForm({ ...form, stock: e.target.value })}
                required
              />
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
          style={{ gridTemplateColumns: "2fr 0.8fr 0.9fr" }}
        >
          <span>item / category</span>
          <span className="text-center">stock</span>
          <span className="text-right">price</span>
        </div>

        <div className="receipt-body">
          {filtered.map((item) => (
            <div key={item.id} className="item-list-row">
              <div>
                <strong>{item.name}</strong>
                <small className="muted-sub">{item.category}</small>
              </div>
              <span
                className={
                  item.stock <= 10 ? "stock-pill low" : "stock-pill ok"
                }
              >
                {item.stock}
              </span>
              <strong className="text-right">
                ${Number(item.price).toFixed(2)}
              </strong>
            </div>
          ))}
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

export function CategoryList({
  categories,
  setCategories,
  items,
  activeTab,
  onTabChange,
  onBack,
}) {
  const [newCat, setNewCat] = useState("");

  const addCat = (e) => {
    e.preventDefault();
    if (!newCat.trim()) return;
    setCategories((prev) => [...prev, { id: Date.now(), name: newCat.trim() }]);
    setNewCat("");
  };

  return (
    <div className="app-wrapper">
      <div className="phone-frame">
        <header className="top-bar">
          <button className="icon-btn" onClick={onBack}>
            ←
          </button>
          <span className="header-title-text">Category List</span>
        </header>

        <form className="inline-add-bar" onSubmit={addCat}>
          <input
            type="text"
            className="search-input"
            placeholder="New category name..."
            value={newCat}
            onChange={(e) => setNewCat(e.target.value)}
          />
          <button type="submit" className="add-top-btn">
            + Add
          </button>
        </form>

        <div className="receipt-body">
          {categories.map((cat) => {
            const count = items.filter((i) => i.category === cat.name).length;
            return (
              <div key={cat.id} className="list-row">
                <strong>🏷️ {cat.name}</strong>
                <span className="badge online">{count} items</span>
              </div>
            );
          })}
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

export function CustomerList({
  customers,
  setCustomers,
  activeTab,
  onTabChange,
  onBack,
}) {
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", balance: "" });

  const filtered = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.phone.includes(search),
  );

  const addCustomer = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setCustomers((prev) => [
      {
        id: Date.now(),
        name: form.name.trim(),
        phone: form.phone || "063-0000000",
        balance: parseFloat(form.balance) || 0,
      },
      ...prev,
    ]);
    setForm({ name: "", phone: "", balance: "" });
    setShowAdd(false);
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
            placeholder="Search customer..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="add-top-btn" onClick={() => setShowAdd(!showAdd)}>
            + New
          </button>
        </header>

        {showAdd && (
          <form className="quick-form-box" onSubmit={addCustomer}>
            <input
              type="text"
              placeholder="Customer name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
            />
            <div
              className="quick-form-row"
              style={{ gridTemplateColumns: "1.2fr 1fr" }}
            >
              <input
                type="text"
                placeholder="Phone (e.g. 063-4412345)"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              <input
                type="number"
                placeholder="Account Due ($)"
                value={form.balance}
                onChange={(e) => setForm({ ...form, balance: e.target.value })}
              />
            </div>
            <button
              type="submit"
              className="save-btn"
              style={{ width: "100%" }}
            >
              Save Customer
            </button>
          </form>
        )}

        <div
          className="history-table-head"
          style={{ gridTemplateColumns: "2fr 1fr" }}
        >
          <span>customer / phone</span>
          <span className="text-right">account due</span>
        </div>

        <div className="receipt-body">
          {filtered.map((cust) => (
            <div key={cust.id} className="list-row">
              <div>
                <strong>{cust.name}</strong>
                <small className="muted-sub">{cust.phone}</small>
              </div>
              <strong className={cust.balance > 0 ? "due-text" : "paid-text"}>
                ${cust.balance.toFixed(2)}
              </strong>
            </div>
          ))}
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
