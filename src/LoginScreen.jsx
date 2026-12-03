import { useState } from "react";

export default function LoginScreen({ employees, onLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    const match = employees.find(
      (emp) =>
        emp.username.toLowerCase() === username.trim().toLowerCase() &&
        emp.password === password,
    );
    if (match) {
      setError("");
      onLogin(match);
    } else {
      setError("Invalid username or password");
    }
  };

  return (
    <div className="app-wrapper">
      <div
        className="phone-frame"
        style={{ justifyContent: "center", padding: 24 }}
      >
        <div className="login-box">
          <div className="login-logo">📦</div>
          <h2 className="login-title">Store POS & Inventory</h2>
          <p className="login-sub">Sign in with your employee account</p>

          <form className="login-form" onSubmit={handleSubmit}>
            <input
              type="text"
              className="login-input"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
            />
            <input
              type="password"
              className="login-input"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />

            {error && <div className="login-error">{error}</div>}

            <button
              type="submit"
              className="save-btn"
              style={{ width: "100%", padding: 13 }}
            >
              Sign In
            </button>
          </form>

          {/* ONE-TAP DEMO ACCOUNTS FOR EASY TESTING */}
          <div className="demo-creds-box">
            <div className="form-section-title" style={{ marginBottom: 6 }}>
              Quick Demo Login
            </div>
            <div className="demo-cred-pills">
              {employees.map((emp) => (
                <button
                  key={emp.id}
                  type="button"
                  className="quick-pill-btn"
                  onClick={() => {
                    setUsername(emp.username);
                    setPassword(emp.password);
                    setError("");
                  }}
                >
                  {emp.role}: {emp.username} / {emp.password}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
