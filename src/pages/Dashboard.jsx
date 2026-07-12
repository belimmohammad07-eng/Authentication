import { Link, useNavigate } from "react-router-dom";

function Dashboard() {
  const navigate = useNavigate();

const handleLogout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
  sessionStorage.removeItem("tempToken");

  navigate("/login");
};

  

  return (
    <div className="dashboard-container">
      <nav className="navbar">
        <h2>SecureAuth</h2>

        <div className="nav-actions">
          <Link to="/settings">Settings</Link>
          <button onClick={handleLogout}>Logout</button>
        </div>
      </nav>

      <main className="dashboard-content">
        <div className="welcome-card">
          <h1>Welcome to Dashboard</h1>
          <p>You have successfully signed in to your account.</p>
        </div>

        <div className="security-card">
          <h2>Account Security</h2>
          <p>
            Enable two-factor authentication to add an extra layer of
            security to your account.
          </p>

          <Link to="/settings" className="settings-link">
            Manage Security Settings
          </Link>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;