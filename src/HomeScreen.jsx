import { useState } from "react";

export default function HomeScreen({
  currentUser,
  onLogout,
  items,
  salesCount,
  heldCount,
  receiveCount,
  clockedIn,
  setClockedIn,
  activeTab,
  onTabSwitch,
  onSelectAction,
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showSideMenu, setShowSideMenu] = useState(false);
  const [showPowerMenu, setShowPowerMenu] = useState(false);

  const perms = currentUser.perms || {};
  const isOwner = currentUser.role === "Owner";

  const groups = [
    {
      title: "Sales",
      buttons: [
        { id: 1, label: "Make a Sale", icon: "🛒", allowed: !!perms.makeSale },
        {
          id: 2,
          label: "Sales History",
          icon: "🧾",
          count: salesCount,
          allowed: true,
        },
        {
          id: 3,
          label: "Held Receipt",
          icon: "⏸️",
          count: heldCount,
          allowed: !!perms.makeSale,
        },
      ],
    },
    {
      title: "Stock",
      buttons: [
        { id: 6, label: "Receive Items", icon: "📥", allowed: !!perms.receive },
        {
          id: 7,
          label: "Re-stock Items",
          icon: "🔄",
          allowed: !!perms.restock,
        },
        {
          id: 8,
          label: "Receive History",
          icon: "📋",
          count: receiveCount,
          allowed: !!perms.receive,
        },
      ],
    },
    {
      title: "Lists",
      buttons: [
        { id: 5, label: "Item List", icon: "📦", allowed: true },
        { id: 9, label: "Category List", icon: "🏷️", allowed: true },
        { id: 12, label: "Customer List", icon: "👥", allowed: true },
      ],
    },
  ];

  const filtered = items.filter((i) =>
    i.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="app-wrapper">
      <div className="phone-frame">
        {showSideMenu && (
          <div
            className="drawer-backdrop"
            onClick={() => setShowSideMenu(false)}
          >
            <div className="side-drawer" onClick={(e) => e.stopPropagation()}>
              <div className="drawer-head">
                <strong>{currentUser.name}</strong>
                <button
                  className="icon-btn"
                  onClick={() => setShowSideMenu(false)}
                >
                  ✕
                </button>
              </div>
              <button
                className="drawer-item"
                disabled={!isOwner}
                onClick={() => {
                  setShowSideMenu(false);
                  onSelectAction("10 - Employee List");
                }}
              >
                👔 Employee List {!isOwner ? "(Owner Only)" : ""}
              </button>
              <button
                className="drawer-item muted"
                onClick={() => setShowSideMenu(false)}
              >
                ✨ More Options (Soon)
              </button>
            </div>
          </div>
        )}

        <header className="top-bar">
          <button className="icon-btn" onClick={() => setShowSideMenu(true)}>
            ☰
          </button>
          <input
            type="text"
            className="search-input"
            placeholder="Search items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="power-wrapper">
            <button
              className={
                showPowerMenu
                  ? "icon-btn power-btn active"
                  : "icon-btn power-btn"
              }
              onClick={() => setShowPowerMenu(!showPowerMenu)}
              title="Shift & Logout"
            >
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M18.36 6.64a9 9 0 1 1-12.73 0" />
                <line x1="12" y1="2" x2="12" y2="12" />
              </svg>
            </button>

            {showPowerMenu && (
              <div className="power-dropdown">
                <button
                  className="dropdown-item"
                  disabled={!perms.eod}
                  onClick={() => {
                    onSelectAction("4 - End of Day");
                    setShowPowerMenu(false);
                  }}
                >
                  🌙 End of Day
                </button>
                <button
                  className="dropdown-item"
                  onClick={() => {
                    setClockedIn(!clockedIn);
                    setShowPowerMenu(false);
                  }}
                >
                  ⏱️ {clockedIn ? "Clock Out" : "Clock In"}
                </button>
                <button
                  className="dropdown-item"
                  style={{
                    color: "var(--danger)",
                    borderTop: "1px solid var(--border)",
                  }}
                  onClick={() => {
                    setShowPowerMenu(false);
                    onLogout();
                  }}
                >
                  🚪 Log Out ({currentUser.username})
                </button>
              </div>
            )}
          </div>
        </header>

        <main className="main-content">
          <div className="status-bar">
            <div className={clockedIn ? "badge online" : "badge offline"}>
              {clockedIn
                ? "● " + currentUser.name + " (" + currentUser.role + ")"
                : "○ Clocked Out"}
            </div>
          </div>

          {searchQuery.trim() !== "" ? (
            <div className="card-panel">
              <h3>Search Results ({filtered.length})</h3>
              {filtered.map((item) => (
                <div key={item.id} className="list-row">
                  <div>
                    <strong>{item.name}</strong>
                    <small>{item.category}</small>
                  </div>
                  <div>
                    {item.stock} in stock • ${item.price}
                  </div>
                </div>
              ))}
            </div>
          ) : activeTab === "Home" ? (
            <div className="grid-sections">
              {groups.map((g) => (
                <section key={g.title} className="action-group">
                  <div className="group-desktop-title">{g.title}</div>
                  <div className="button-grid">
                    {g.buttons.map((b) => (
                      <button
                        key={b.id}
                        className="tile-btn"
                        disabled={!b.allowed}
                        onClick={() => onSelectAction(b.id + " - " + b.label)}
                      >
                        {b.count > 0 && (
                          <div className="tile-badge">{b.count}</div>
                        )}
                        <div className="tile-icon">{b.icon}</div>
                        <div className="tile-label">{b.label}</div>
                      </button>
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="card-panel">
              <h2>{activeTab}</h2>
              <p>
                Logged in as <strong>{currentUser.name}</strong> (
                {currentUser.role}).
              </p>
            </div>
          )}
        </main>

        <nav className="bottom-nav">
          {["Home", "Reports", "Settings"].map((tab) => (
            <button
              key={tab}
              disabled={tab === "Reports" && !perms.reports}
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
