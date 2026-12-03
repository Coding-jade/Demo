import { useState } from "react";

export default function HomeScreen({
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

  const groups = [
    {
      title: "Sales",
      buttons: [
        { id: 1, label: "Make a Sale", icon: "🛒" },
        { id: 2, label: "Sales History", icon: "🧾", count: salesCount },
        { id: 3, label: "Held Receipt", icon: "⏸️", count: heldCount },
      ],
    },
    {
      title: "Stock",
      buttons: [
        { id: 6, label: "Receive Items", icon: "📥" },
        { id: 7, label: "Re-stock Items", icon: "🔄" },
        { id: 8, label: "Receive History", icon: "📋", count: receiveCount },
      ],
    },
    {
      title: "Lists",
      buttons: [
        { id: 5, label: "Item List", icon: "📦" },
        { id: 9, label: "Category List", icon: "🏷️" },
        { id: 12, label: "Customer List", icon: "👥" },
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
                <strong>Store Menu</strong>
                <button
                  className="icon-btn"
                  onClick={() => setShowSideMenu(false)}
                >
                  ✕
                </button>
              </div>
              <button
                className="drawer-item"
                onClick={() => {
                  setShowSideMenu(false);
                  onSelectAction("10 - Employee List");
                }}
              >
                👔 Employee List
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
            >
              ⏻
            </button>
            {showPowerMenu && (
              <div className="power-dropdown">
                <button
                  className="dropdown-item"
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
              </div>
            )}
          </div>
        </header>

        <main className="main-content">
          <div className="status-bar">
            <span className={clockedIn ? "badge online" : "badge offline"}>
              {clockedIn ? "● Shift Active" : "○ Clocked Out"}
            </span>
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
                  <span>
                    {item.stock} in stock • ${item.price}
                  </span>
                </div>
              ))}
            </div>
          ) : activeTab === "Home" ? (
            <div className="grid-sections">
              {groups.map((g) => (
                <section key={g.title} className="action-group">
                  <div className="button-grid">
                    {g.buttons.map((b) => (
                      <button
                        key={b.id}
                        className="tile-btn"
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
              <p>Demo {activeTab.toLowerCase()} screen.</p>
            </div>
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
