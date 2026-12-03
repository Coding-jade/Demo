import { useState } from "react";

const PERM_KEYS = [
  { key: "makeSale", label: "Make a Sale" },
  { key: "receive", label: "Receive Items" },
  { key: "restock", label: "Re-stock Items" },
  { key: "reports", label: "See Reports" },
  { key: "eod", label: "End of Day" },
];

export default function EmployeeList({ employees, setEmployees, onBack }) {
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState(null);

  const openNew = () => {
    setEditing({
      id: Date.now(),
      isNew: true,
      name: "",
      role: "Cashier",
      username: "",
      password: "",
      perms: {
        makeSale: true,
        receive: false,
        restock: false,
        reports: false,
        eod: false,
      },
    });
  };

  const togglePerm = (key) => {
    setEditing((prev) => ({
      ...prev,
      perms: { ...prev.perms, [key]: !prev.perms[key] },
    }));
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!editing.name.trim() || !editing.username.trim()) return;
    if (editing.isNew) {
      const { isNew, ...clean } = editing;
      setEmployees((prev) => [...prev, clean]);
    } else {
      setEmployees((prev) =>
        prev.map((emp) => (emp.id === editing.id ? editing : emp)),
      );
    }
    setEditing(null);
  };

  const filtered = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(search.toLowerCase()) ||
      e.username.toLowerCase().includes(search.toLowerCase()),
  );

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
            placeholder="Search employee..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button className="add-top-btn" onClick={openNew}>
            + New
          </button>
        </header>

        <div
          className="history-table-head"
          style={{ gridTemplateColumns: "1.6fr 1fr 0.8fr" }}
        >
          <span>employee (tap to edit)</span>
          <span>user</span>
          <span className="text-right">access</span>
        </div>

        <div className="receipt-body">
          {filtered.map((emp) => {
            const count = Object.values(emp.perms).filter(Boolean).length;
            return (
              <button
                key={emp.id}
                className="item-list-btn-row"
                style={{ gridTemplateColumns: "1.6fr 1fr 0.8fr" }}
                onClick={() => setEditing({ ...emp })}
              >
                <div>
                  <strong>{emp.name}</strong>
                  <small className="muted-sub">{emp.role}</small>
                </div>
                <span className="muted-sub">@{emp.username}</span>
                <span className="stock-pill ok">
                  {count}/{PERM_KEYS.length}
                </span>
              </button>
            );
          })}
        </div>

        {editing && (
          <div className="modal-backdrop">
            <form className="edit-item-modal" onSubmit={handleSave}>
              <div className="edit-modal-head">
                <strong>
                  {editing.isNew ? "New Employee" : "Edit Employee"}
                </strong>
                {!editing.isNew && (
                  <button
                    type="button"
                    className="remove-line-btn"
                    onClick={() => {
                      setEmployees((p) => p.filter((x) => x.id !== editing.id));
                      setEditing(null);
                    }}
                  >
                    Delete
                  </button>
                )}
              </div>

              <div
                className="quick-form-row"
                style={{ gridTemplateColumns: "1.4fr 1fr" }}
              >
                <input
                  type="text"
                  placeholder="Full Name *"
                  value={editing.name}
                  onChange={(e) =>
                    setEditing({ ...editing, name: e.target.value })
                  }
                  required
                />
                <select
                  value={editing.role}
                  onChange={(e) =>
                    setEditing({ ...editing, role: e.target.value })
                  }
                >
                  <option>Owner</option>
                  <option>Manager</option>
                  <option>Cashier</option>
                  <option>Stock Clerk</option>
                </select>
              </div>

              <div
                className="quick-form-row"
                style={{ gridTemplateColumns: "1fr 1fr" }}
              >
                <input
                  type="text"
                  placeholder="Username *"
                  value={editing.username}
                  onChange={(e) =>
                    setEditing({ ...editing, username: e.target.value })
                  }
                  required
                />
                <input
                  type="text"
                  placeholder="Password *"
                  value={editing.password}
                  onChange={(e) =>
                    setEditing({ ...editing, password: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-section-title" style={{ marginTop: 4 }}>
                Owner Permissions (Allow / Block)
              </div>
              <div className="perm-list">
                {PERM_KEYS.map((p) => (
                  <label key={p.key} className="perm-toggle-row">
                    <span>{p.label}</span>
                    <input
                      type="checkbox"
                      checked={!!editing.perms[p.key]}
                      onChange={() => togglePerm(p.key)}
                    />
                  </label>
                ))}
              </div>

              <div className="modal-btns">
                <button
                  type="button"
                  className="modal-cancel"
                  onClick={() => setEditing(null)}
                >
                  Cancel
                </button>
                <button type="submit" className="modal-ok">
                  Save
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
