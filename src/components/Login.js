import React, { useState } from "react";
import { Eye, EyeOff, ArrowRight, Phone, Lock } from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Login() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    phone: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.phone || !formData.password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const response = await fetch(
        `http://localhost:2006/login?phone=${formData.phone}&password=${formData.password}`
      );

      const data = await response.json();

      if (data.success) {
        localStorage.setItem("user", "true");
        localStorage.setItem("userPhone", formData.phone);

        alert("Login Successful!");
        navigate("/");
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Server error. Please try again.");
    }
  };

  

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@500;700&family=DM+Sans:wght@300;400;500;600&display=swap');

        *, *::before, *::after {
          box-sizing: border-box;
          margin: 0;
          padding: 0;
        }

        body {
          font-family: 'DM Sans', sans-serif;
          background: #0d0d0d;
        }

        .login-wrapper {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          overflow: hidden;
        }

        /* ── LEFT PANEL ── */
        .left-panel {
          background: linear-gradient(145deg, #1a0a00 0%, #2d1200 40%, #0d0d0d 100%);
          display: flex;
          flex-direction: column;
          justify-content: center;
          padding: 60px 64px;
          position: relative;
          overflow: hidden;
        }

        .left-panel::before {
          content: '';
          position: absolute;
          top: -120px; left: -120px;
          width: 500px; height: 500px;
          background: radial-gradient(circle, rgba(234,140,71,0.18) 0%, transparent 70%);
          pointer-events: none;
        }

        .left-panel::after {
          content: '';
          position: absolute;
          bottom: -80px; right: -80px;
          width: 350px; height: 350px;
          background: radial-gradient(circle, rgba(231,109,19,0.12) 0%, transparent 70%);
          pointer-events: none;
        }

        .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(234,140,71,0.12);
          border: 1px solid rgba(234,140,71,0.25);
          border-radius: 100px;
          padding: 8px 18px;
          margin-bottom: 48px;
          width: fit-content;
        }

        .brand-badge-dot {
          width: 8px; height: 8px;
          border-radius: 50%;
          background: #ea8c47;
          box-shadow: 0 0 8px #ea8c47;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .brand-badge span {
          font-size: 13px;
          font-weight: 500;
          color: #ea8c47;
          letter-spacing: 0.06em;
          text-transform: uppercase;
        }

        .left-headline {
          font-family: 'Playfair Display', serif;
          font-size: 52px;
          font-weight: 700;
          line-height: 1.15;
          color: #ffffff;
          margin-bottom: 20px;
        }

        .left-headline span { color: #ea8c47; }

        .left-subtext {
          font-size: 15px;
          color: rgba(255,255,255,0.45);
          line-height: 1.7;
          max-width: 340px;
          margin-bottom: 60px;
        }

        .feature-list {
          display: flex;
          flex-direction: column;
          gap: 18px;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 14px;
        }

        .feature-icon {
          width: 38px; height: 38px;
          border-radius: 10px;
          background: rgba(234,140,71,0.12);
          border: 1px solid rgba(234,140,71,0.2);
          display: flex;
          align-items: center;
          justify-content: center;
          flex-shrink: 0;
        }

        .feature-icon svg {
          width: 16px; height: 16px;
          stroke: #ea8c47;
        }

        .feature-text {
          font-size: 14px;
          color: rgba(255,255,255,0.6);
        }

        /* ── RIGHT PANEL ── */
        .right-panel {
          background: #f7f4ef;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 60px 56px;
          position: relative;
        }

        .right-panel::before {
          content: '';
          position: absolute;
          top: 0; left: 0; right: 0; bottom: 0;
          background-image:
            radial-gradient(circle at 80% 20%, rgba(234,140,71,0.06) 0%, transparent 50%),
            radial-gradient(circle at 20% 80%, rgba(231,109,19,0.04) 0%, transparent 50%);
          pointer-events: none;
        }

        .form-container {
          width: 100%;
          max-width: 420px;
          position: relative;
          z-index: 1;
          animation: slideUp 0.55s cubic-bezier(0.22, 1, 0.36, 1) both;
        }

        @keyframes slideUp {
          from { opacity: 0; transform: translateY(24px); }
          to   { opacity: 1; transform: translateY(0); }
        }

        .form-eyebrow {
          font-size: 12px;
          font-weight: 600;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: #ea8c47;
          margin-bottom: 10px;
        }

        .form-title {
          font-family: 'Playfair Display', serif;
          font-size: 38px;
          font-weight: 700;
          color: #111;
          line-height: 1.1;
          margin-bottom: 6px;
        }

        .form-subtitle {
          font-size: 14px;
          color: #888;
        }

        .divider {
          width: 48px; height: 3px;
          background: linear-gradient(90deg, #ea8c47, #e76d13);
          border-radius: 2px;
          margin: 16px 0 36px;
        }

        .field-group { margin-bottom: 20px; }

        .field-label {
          display: block;
          font-size: 11px;
          font-weight: 600;
          letter-spacing: 0.09em;
          text-transform: uppercase;
          color: #555;
          margin-bottom: 8px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 16px;
          color: #c0b8ae;
          display: flex;
          align-items: center;
          pointer-events: none;
          transition: color 0.2s;
        }

        .input-wrapper:focus-within .input-icon { color: #ea8c47; }

        .field-input {
          width: 100%;
          padding: 15px 46px;
          background: #ffffff;
          border: 1.5px solid #e5dfd6;
          border-radius: 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 14px;
          color: #111;
          outline: none;
          transition: all 0.25s ease;
          box-shadow: 0 1px 3px rgba(0,0,0,0.04);
        }

        .field-input::placeholder { color: #c0b8ae; font-weight: 300; }

        .field-input:focus {
          border-color: #ea8c47;
          background: #fff;
          box-shadow: 0 0 0 4px rgba(234,140,71,0.12);
        }

        .eye-toggle {
          position: absolute;
          right: 16px;
          cursor: pointer;
          color: #c0b8ae;
          display: flex;
          align-items: center;
          background: none !important;
          border: none !important;
          padding: 0 !important;
          width: auto !important;
          box-shadow: none !important;
          transform: none !important;
          margin: 0 !important;
          border-radius: 0 !important;
          transition: color 0.2s;
        }

        .eye-toggle:hover {
          color: #ea8c47;
          background: none !important;
          transform: none !important;
          box-shadow: none !important;
        }

        .forgot-row {
          text-align: right;
          margin-top: 8px;
        }

        .forgot-link {
          font-family: 'DM Sans', sans-serif;
          font-size: 13px;
          color: #ea8c47;
          font-weight: 500;
          cursor: pointer;
          background: none !important;
          border: none !important;
          padding: 0 !important;
          width: auto !important;
          box-shadow: none !important;
          transform: none !important;
          margin: 0 !important;
          border-radius: 0 !important;
          letter-spacing: 0 !important;
        }

        .forgot-link:hover {
          text-decoration: underline;
          background: none !important;
          transform: none !important;
          box-shadow: none !important;
        }

        .submit-btn {
          width: 100%;
          padding: 16px 28px;
          margin-top: 28px;
          background: linear-gradient(135deg, #ea8c47 0%, #e76d13 100%);
          color: #fff;
          border: none;
          border-radius: 14px;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.3s ease;
          box-shadow: 0 8px 24px rgba(231,109,19,0.28);
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          letter-spacing: 0.02em;
        }

        .submit-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(231,109,19,0.40);
          background: linear-gradient(135deg, #f09a57 0%, #ea7a20 100%);
        }

        .btn-arrow { transition: transform 0.2s ease; }
        .submit-btn:hover .btn-arrow { transform: translateX(4px); }

        .register-row {
          text-align: center;
          margin-top: 28px;
          font-size: 14px;
          color: #999;
        }

        .register-link {
          font-family: 'DM Sans', sans-serif;
          color: #e76d13;
          font-weight: 600;
          cursor: pointer;
          background: none !important;
          border: none !important;
          padding: 0 !important;
          width: auto !important;
          box-shadow: none !important;
          transform: none !important;
          border-radius: 0 !important;
          font-size: 14px !important;
          letter-spacing: 0 !important;
          margin: 0 !important;
        }

        .register-link:hover {
          text-decoration: underline;
          background: none !important;
          transform: none !important;
          box-shadow: none !important;
        }

        @media (max-width: 900px) {
          .login-wrapper { grid-template-columns: 1fr; }
          .left-panel { display: none; }
          .right-panel { padding: 40px 24px; min-height: 100vh; }
        }
      `}</style>

      <div className="login-wrapper">
        {/* Left decorative panel */}
        <div className="left-panel">
          <div className="brand-badge">
            <div className="brand-badge-dot" />
            <span>Secure Portal</span>
          </div>

          <h1 className="left-headline">
            Welcome<br />back to <span>your<br />account</span>
          </h1>

          <p className="left-subtext">
            Sign in to access your dashboard, manage your profile, and stay connected.
          </p>

          <div className="feature-list">
            {[
              "Secure & encrypted login",
              "Instant access to your dashboard",
              "24/7 account support",
            ].map((label, i) => (
              <div className="feature-item" key={i}>
                <div className="feature-icon">
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <span className="feature-text">{label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Right form panel */}
        <div className="right-panel">
          <div className="form-container">
            <div className="form-eyebrow">Account Access</div>
            <h2 className="form-title">Sign In</h2>
            <p className="form-subtitle">Enter your credentials to continue</p>
            <div className="divider" />

            <form onSubmit={handleSubmit}>
              <div className="field-group">
                <label className="field-label">Phone Number</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Phone size={16} /></span>
                  <input
                    className="field-input"
                    type="tel"
                    name="phone"
                    placeholder="Enter your phone number"
                    required
                    value={formData.phone}
                    onChange={handleChange}
                  />
                </div>
              </div>

              <div className="field-group">
                <label className="field-label">Password</label>
                <div className="input-wrapper">
                  <span className="input-icon"><Lock size={16} /></span>
                  <input
                    className="field-input"
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Enter your password"
                    required
                    value={formData.password}
                    onChange={handleChange}
                  />
                  <button
                    type="button"
                    className="eye-toggle"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                <div className="forgot-row">
                  <button type="button" className="forgot-link">Forgot Password?</button>
                </div>
              </div>

              <button type="submit" className="submit-btn">
                Sign In
                <ArrowRight size={18} className="btn-arrow" />
              </button>
            </form>

            <div className="register-row">
              Don't have an account?{" "}
              <button type="button" className="register-link" onClick={() => navigate("/signup")}>
                Register here
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}