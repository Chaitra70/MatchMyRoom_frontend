import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Building, Lock, Phone, Eye, EyeOff, 
  ArrowRight, Shield, Key, UserCheck, Home
} from "lucide-react";

export default function PGOwnerLogin() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    phone: "",
    password: "",
    rememberMe: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    // Validate phone number
    if (!formData.phone) {
      alert("Please enter your phone number");
      setLoading(false);
      return;
    }
    
    // Validate phone number format (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert("Please enter a valid 10-digit phone number");
      setLoading(false);
      return;
    }
    
    if (!formData.password) {
      alert("Please enter your password");
      setLoading(false);
      return;
    }
    
    try {
      // API call to backend
      const response = await fetch("http://localhost:2006/pgowner-login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          phone: formData.phone,
          password: formData.password
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        // Store ONLY login status and phone number in localStorage
        localStorage.setItem("pgOwner", "true");
        localStorage.setItem("pgOwnerPhone", formData.phone);
        // NO name or ID stored
        
        alert("Login successful!");
        navigate("/pgownerdashboard");
      } else {
        alert(data.message || "Login failed");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pg-owner-login-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .pg-owner-login-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8f6ea 0%, #e5dfd6 100%);
          font-family: 'DM Sans', sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .login-container {
          max-width: 1100px;
          width: 100%;
          display: flex;
          border-radius: 32px;
          overflow: hidden;
          box-shadow: 0 30px 60px rgba(0,0,0,0.35);
          animation: slideIn 0.6s cubic-bezier(0.16, 1, 0.3, 1);
        }

        @keyframes slideIn {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Left Panel - PG Owner Info */
        .left-panel {
          flex: 1;
          background: linear-gradient(135deg, #2d1a0c 0%, #1a0a00 100%);
          padding: 50px 40px;
          color: white;
          position: relative;
          overflow: hidden;
        }

        .left-panel::before {
          content: '';
          position: absolute;
          top: -100px;
          right: -100px;
          width: 300px;
          height: 300px;
          background: radial-gradient(circle, rgba(234,140,71,0.2) 0%, transparent 70%);
          border-radius: 50%;
        }

        .left-panel::after {
          content: '';
          position: absolute;
          bottom: -80px;
          left: -80px;
          width: 250px;
          height: 250px;
          background: radial-gradient(circle, rgba(231,109,19,0.15) 0%, transparent 70%);
          border-radius: 50%;
        }

        .owner-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(234,140,71,0.15);
          border: 1px solid rgba(234,140,71,0.3);
          border-radius: 50px;
          padding: 10px 20px;
          margin-bottom: 40px;
          position: relative;
          z-index: 2;
        }

        .badge-dot {
          width: 10px;
          height: 10px;
          background: #ea8c47;
          border-radius: 50%;
          box-shadow: 0 0 10px #ea8c47;
          animation: pulse 2s infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.4; }
        }

        .owner-badge span {
          font-size: 14px;
          font-weight: 600;
          letter-spacing: 0.5px;
          color: #ea8c47;
        }

        .left-panel h1 {
          font-family: 'Playfair Display', serif;
          font-size: 42px;
          font-weight: 700;
          margin-bottom: 20px;
          line-height: 1.2;
          position: relative;
          z-index: 2;
        }

        .left-panel h1 span {
          color: #ea8c47;
        }

        .left-panel p {
          color: rgba(255,255,255,0.7);
          font-size: 16px;
          line-height: 1.6;
          margin-bottom: 40px;
          max-width: 300px;
          position: relative;
          z-index: 2;
        }

        .feature-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          z-index: 2;
        }

        .feature-item {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .feature-icon {
          width: 45px;
          height: 45px;
          background: rgba(234,140,71,0.15);
          border: 1px solid rgba(234,140,71,0.3);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #ea8c47;
        }

        .feature-text h4 {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 5px;
        }

        .feature-text p {
          font-size: 13px;
          color: rgba(255,255,255,0.5);
          margin-bottom: 0;
        }

        /* Right Panel - Login Form */
        .right-panel {
          flex: 1;
          background: white;
          padding: 50px 40px;
          display: flex;
          flex-direction: column;
          justify-content: center;
        }

        .form-header {
          margin-bottom: 30px;
        }

        .form-header h2 {
          font-family: 'Playfair Display', serif;
          font-size: 36px;
          font-weight: 700;
          color: #1a0a00;
          margin-bottom: 10px;
        }

        .form-header p {
          color: #777;
          font-size: 14px;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .divider {
          width: 60px;
          height: 3px;
          background: linear-gradient(90deg, #ea8c47, #e76d13);
          border-radius: 2px;
          margin: 15px 0 25px;
        }

        /* Form Groups */
        .form-group {
          margin-bottom: 20px;
        }

        .form-label {
          display: block;
          font-size: 12px;
          font-weight: 600;
          color: #555;
          margin-bottom: 8px;
          text-transform: uppercase;
          letter-spacing: 0.5px;
        }

        .input-wrapper {
          position: relative;
          display: flex;
          align-items: center;
        }

        .input-icon {
          position: absolute;
          left: 15px;
          top: 50%;
          transform: translateY(-50%);
          color: #ea8c47;
          z-index: 1;
        }

        .input-field {
          width: 100%;
          padding: 16px 20px 16px 50px;
          background: #f8f6ea;
          border: 2px solid #edddd0;
          border-radius: 14px;
          font-size: 15px;
          color: #1a0a00;
          transition: all 0.3s ease;
          font-family: 'DM Sans', sans-serif;
        }

        .input-field:focus {
          outline: none;
          border-color: #ea8c47;
          background: white;
          box-shadow: 0 0 0 4px rgba(234,140,71,0.1);
        }

        .password-toggle {
          position: absolute;
          right: 15px;
          top: 50%;
          transform: translateY(-50%);
          background: none;
          border: none;
          color: #777;
          cursor: pointer;
          display: flex;
          align-items: center;
          padding: 5px;
          transition: color 0.3s ease;
        }

        .password-toggle:hover {
          color: #ea8c47;
        }

        /* Remember Me & Forgot Password */
        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 15px 0 25px;
        }

        .remember-me {
          display: flex;
          align-items: center;
          gap: 8px;
          cursor: pointer;
        }

        .remember-me input[type="checkbox"] {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #ea8c47;
        }

        .remember-me span {
          font-size: 14px;
          color: #555;
        }

        .forgot-link {
          background: none;
          border: none;
          color: #ea8c47;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.3s ease;
        }

        .forgot-link:hover {
          color: #e76d13;
          text-decoration: underline;
        }

        /* Login Button */
        .login-btn {
          width: 100%;
          padding: 18px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          color: white;
          border: none;
          border-radius: 14px;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          transition: all 0.3s ease;
          box-shadow: 0 10px 25px rgba(231,109,19,0.35);
          margin-bottom: 20px;
        }

        .login-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(231,109,19,0.45);
        }

        .login-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .spinner {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        /* Sign Up Link */
        .signup-section {
          text-align: center;
          margin-top: 15px;
        }

        .signup-text {
          color: #777;
          font-size: 14px;
        }

        .signup-link {
          background: none;
          border: none;
          color: #ea8c47;
          font-weight: 600;
          cursor: pointer;
          transition: color 0.3s ease;
          margin-left: 5px;
        }

        .signup-link:hover {
          color: #e76d13;
          text-decoration: underline;
        }

        /* Back to User Login */
        .back-link {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 1px solid #edddd0;
        }

        .back-btn {
          background: none;
          border: none;
          color: #777;
          font-size: 14px;
          cursor: pointer;
          display: flex;
          align-items: center;
          gap: 5px;
          transition: color 0.3s ease;
        }

        .back-btn:hover {
          color: #ea8c47;
        }

        @media (max-width: 768px) {
          .login-container {
            flex-direction: column;
          }
          
          .left-panel {
            padding: 40px 30px;
          }
          
          .left-panel h1 {
            font-size: 32px;
          }
          
          .right-panel {
            padding: 40px 30px;
          }
          
          .form-header h2 {
            font-size: 28px;
          }
        }
      `}</style>

      <div className="login-container">
        {/* Left Panel - PG Owner Information */}
        <div className="left-panel">
          <div className="owner-badge">
            <div className="badge-dot"></div>
            <span>PG OWNER PORTAL</span>
          </div>
          
          <h1>Manage Your <span>Properties</span> with Ease</h1>
          
          <p>Access your dashboard to list rooms, manage bookings, and connect with potential tenants.</p>
          
          <div className="feature-list">
            <div className="feature-item">
              <div className="feature-icon">
                <Home size={22} />
              </div>
              <div className="feature-text">
                <h4>List Your Properties</h4>
                <p>Add and manage multiple PG listings</p>
              </div>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <UserCheck size={22} />
              </div>
              <div className="feature-text">
                <h4>Manage Tenants</h4>
                <p>Review and approve tenant requests</p>
              </div>
            </div>
            
            <div className="feature-item">
              <div className="feature-icon">
                <Shield size={22} />
              </div>
              <div className="feature-text">
                <h4>Secure Dashboard</h4>
                <p>Safe and encrypted owner portal</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Login Form */}
        <div className="right-panel">
          <div className="form-header">
            <h2>PG Owner Login</h2>
            <p>
              <Building size={18} color="#ea8c47" />
              Access your owner dashboard
            </p>
            <div className="divider"></div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Phone Input */}
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Phone size={18} />
                </span>
                <input
                  type="tel"
                  name="phone"
                  className="input-field"
                  placeholder="Enter your 10-digit phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  maxLength="10"
                  required
                />
              </div>
            </div>

            {/* Password Input */}
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon">
                  <Lock size={18} />
                </span>
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  className="input-field"
                  placeholder="Enter your password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            </div>

            {/* Login Button */}
            <button 
              type="submit" 
              className="login-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner">⏳</span>
                  Logging in...
                </>
              ) : (
                <>
                  <Key size={18} />
                  Login as PG Owner
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            {/* Sign Up Link */}
            <div className="signup-section">
              <span className="signup-text">Don't have a PG owner account?</span>
              <button 
                type="button" 
                className="signup-link"
                onClick={() => navigate("/pgownersignup")}
              >
                Register here
              </button>
            </div>

            {/* Back to User Login */}
            <div className="back-link">
              <button 
                type="button" 
                className="back-btn"
                onClick={() => navigate("/login")}
              >
                ← Back to User Login
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}