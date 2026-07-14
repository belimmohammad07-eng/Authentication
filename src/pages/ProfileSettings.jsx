import { useState } from "react";
import { useNavigate } from "react-router-dom";
  

function ProfileSettings() {
  const navigate = useNavigate();

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [phone, setPhone] = useState("");

  const handleToggle = () => {
    setTwoFactorEnabled(!twoFactorEnabled);
  };

 const handleSave = async (e) => {
  e.preventDefault();

  if (twoFactorEnabled && !phone.trim()) {
    alert("Please enter your phone number");
    return;
  }

  const token = localStorage.getItem("token");

  if (!token) {
    alert("Please log in again");
    navigate("/login");
    return;
  }

  try {
    const response = await fetch(
      "http://localhost:5000/api/user/profile",
      {
        method: "PATCH",

        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },

        body: JSON.stringify({
          twoFactorEnabled,
          phone,
        }),
      }
    );

    const data = await response.json();

    if (!response.ok) {
      alert(data.error);

      if (response.status === 401) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        navigate("/login");
      }

      return;
    }

    localStorage.setItem(
      "user",
      JSON.stringify(data.user)
    );

    alert(data.message);
  } catch (error) {
    console.error("Settings error:", error);
    alert("Cannot connect to the server");
  }
};

  return (
    <div className="settings-container">
      <div className="settings-card">
        <button
          className="back-dashboard-btn"
          onClick={() => navigate("/dashboard")}
        >
          ← Back to Dashboard
        </button>

        <h1>Profile Settings</h1>
        <p className="settings-subtitle">
          Manage your account security settings
        </p>

        <form onSubmit={handleSave}>
          <div className="two-factor-section">
            <div>
              <h3>Two-Factor Authentication</h3>
              <p>
                Receive a verification code when you sign in.
              </p>
            </div>

            <label className="switch">
              <input
                type="checkbox"
                checked={twoFactorEnabled}
                onChange={handleToggle}
              />
              <span className="slider"></span>
            </label>
          </div>

          {twoFactorEnabled && (
            <div className="form-group phone-section">
              <label>Phone Number</label>

              <input
                type="tel"
                placeholder="+91 9876543210"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
              />

              <small>
                Your phone number will be used to send OTP codes.
              </small>
            </div>
          )}

          <button type="submit" className="primary-btn">
            Save Settings
          </button>
        </form>
      </div>
    </div>
  );
}

export default ProfileSettings;