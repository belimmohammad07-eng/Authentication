import { useState } from "react";
import { useNavigate } from "react-router-dom";

function VerifyOTP() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resending, setResending] = useState(false);

  const navigate = useNavigate();

  const handleOTPChange = (e) => {
    const value = e.target.value.replace(/\D/g, "");

    if (value.length <= 6) {
      setOtp(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (otp.length !== 6) {
      alert("Please enter a valid 6-digit OTP");
      return;
    }

    const tempToken = sessionStorage.getItem("tempToken");

    if (!tempToken) {
      alert("Your login session has expired. Please log in again.");
      navigate("/login");
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/verify-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            otp,
            tempToken,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error);

        if (response.status === 401 || response.status === 429) {
          sessionStorage.removeItem("tempToken");
          navigate("/login");
        }

        return;
      }

      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      sessionStorage.removeItem("tempToken");

      alert(data.message);
      navigate("/dashboard");
    } catch (error) {
      console.error("OTP verification error:", error);
      alert("Cannot connect to the server");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    const tempToken = sessionStorage.getItem("tempToken");

    if (!tempToken) {
      alert("Your login session has expired. Please log in again.");
      navigate("/login");
      return;
    }

    try {
      setResending(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/resend-otp",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            tempToken,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(data.error);

        if (response.status === 401) {
          sessionStorage.removeItem("tempToken");
          navigate("/login");
        }

        return;
      }

      setOtp("");
      alert(data.message);
    } catch (error) {
      console.error("Resend OTP error:", error);
      alert("Cannot connect to the server");
    } finally {
      setResending(false);
    }
  };

  const handleBackToLogin = () => {
    sessionStorage.removeItem("tempToken");
    navigate("/login");
  };

  return (
    <div className="auth-container">
      <div className="auth-card otp-card">
        <div className="otp-icon">🔐</div>

        <h1>Verify OTP</h1>

        <p className="subtitle">
          Enter the 6-digit verification code sent to your email
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Verification Code</label>

            <input
              type="text"
              inputMode="numeric"
              placeholder="000000"
              value={otp}
              onChange={handleOTPChange}
              className="otp-input"
              maxLength="6"
              autoComplete="one-time-code"
              autoFocus
              disabled={loading}
              required
            />
          </div>

          <button
            type="submit"
            className="primary-btn"
            disabled={loading}
          >
            {loading ? "Verifying..." : "Verify OTP"}
          </button>
        </form>

        <p className="otp-expiry">
          Code expires in 10 minutes
        </p>

        <button
          type="button"
          className="resend-btn"
          onClick={handleResend}
          disabled={resending || loading}
        >
          {resending ? "Sending..." : "Resend Code"}
        </button>

        <button
          type="button"
          className="back-btn"
          onClick={handleBackToLogin}
          disabled={loading}
        >
          Back to Login
        </button>
      </div>
    </div>
  );
}

export default VerifyOTP;