import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  Building, User, Mail, Lock, MapPin, 
  Eye, EyeOff, ArrowRight, CheckCircle,
  Home, Globe, Hash, FileText, Phone
} from "lucide-react";

export default function PGOwnerSignup() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [passwordMatch, setPasswordMatch] = useState(true);
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    district: "",
    state: "",
    area: "",
    address: "",
    password: "",
    confirmPassword: "",
    agreeTerms: false
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value
    });

    // Check password match when either password field changes
    if (name === "password" || name === "confirmPassword") {
      if (name === "password") {
        setPasswordMatch(value === formData.confirmPassword);
      } else {
        setPasswordMatch(formData.password === value);
      }
    }
  };

  const validateForm = () => {
    // Check all required fields
    if (!formData.firstName || !formData.lastName || !formData.email || 
        !formData.phone || !formData.district || !formData.state || 
        !formData.area || !formData.address || !formData.password || 
        !formData.confirmPassword) {
      alert("Please fill in all fields");
      return false;
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email)) {
      alert("Please enter a valid email address");
      return false;
    }

    // Validate phone number (10 digits)
    const phoneRegex = /^\d{10}$/;
    if (!phoneRegex.test(formData.phone)) {
      alert("Please enter a valid 10-digit phone number");
      return false;
    }

    // Check password length
    if (formData.password.length < 8) {
      alert("Password must be at least 8 characters long");
      return false;
    }

    // Check password match
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match");
      return false;
    }

    // Check terms agreement
    if (!formData.agreeTerms) {
      alert("Please agree to the terms and conditions");
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);
    
    try {
      // Send data to backend API
      const response = await fetch("http://localhost:2006/pgowner-signup", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          district: formData.district,
          state: formData.state,
          area: formData.area,
          address: formData.address,
          password: formData.password,
          confirmPassword: formData.confirmPassword
        })
      });
      
      const data = await response.json();
      
      if (data.success) {
        alert("Registration successful! Please login.");
        navigate("/pgownerlogin");
      } else {
        alert(data.message || "Registration failed");
      }
    } catch (error) {
      console.error("Signup error:", error);
      alert("Server error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pg-owner-signup-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&family=Playfair+Display:wght@500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .pg-owner-signup-page {
          min-height: 100vh;
          background: linear-gradient(135deg, #f8f6ea 0%, #e5dfd6 100%);
          font-family: 'DM Sans', sans-serif;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 30px 20px;
        }

        .signup-container {
          max-width: 1200px;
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

        /* Left Panel - Branding */
        .left-panel {
          flex: 1;
          background: linear-gradient(135deg, #2d1a0c 0%, #1a0a00 100%);
          padding: 60px 40px;
          color: white;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: center;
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

        .brand-badge {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          background: rgba(234,140,71,0.15);
          border: 1px solid rgba(234,140,71,0.3);
          border-radius: 50px;
          padding: 10px 20px;
          margin-bottom: 30px;
          position: relative;
          z-index: 2;
          width: fit-content;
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

        .brand-badge span {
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
          max-width: 350px;
          position: relative;
          z-index: 2;
        }

        .benefits-list {
          display: flex;
          flex-direction: column;
          gap: 20px;
          position: relative;
          z-index: 2;
        }

        .benefit-item {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .benefit-icon {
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

        .benefit-text h4 {
          font-size: 16px;
          font-weight: 600;
          margin-bottom: 5px;
        }

        .benefit-text p {
          font-size: 13px;
          color: rgba(255,255,255,0.5);
          margin-bottom: 0;
        }

        /* Right Panel - Signup Form */
        .right-panel {
          flex: 1.5;
          background: white;
          padding: 50px 40px;
          overflow-y: auto;
          max-height: 800px;
        }

        .form-header {
          margin-bottom: 30px;
        }

        .form-header h2 {
          font-family: 'Playfair Display', serif;
          font-size: 32px;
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

        /* Form Grid */
        .form-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 20px;
        }

        .form-group {
          margin-bottom: 15px;
        }

        .form-group.full-width {
          grid-column: span 2;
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
          padding: 14px 20px 14px 50px;
          background: #f8f6ea;
          border: 2px solid #edddd0;
          border-radius: 12px;
          font-size: 14px;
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

        .input-field.error {
          border-color: #ef4444;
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

        /* Password Match Indicator */
        .password-match-indicator {
          display: flex;
          align-items: center;
          gap: 5px;
          margin-top: 5px;
          font-size: 12px;
        }

        .match-success {
          color: #4CAF50;
        }

        .match-error {
          color: #ef4444;
        }

        /* Terms Checkbox */
        .terms-checkbox {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 20px 0;
          cursor: pointer;
        }

        .terms-checkbox input[type="checkbox"] {
          width: 18px;
          height: 18px;
          cursor: pointer;
          accent-color: #ea8c47;
        }

        .terms-checkbox span {
          font-size: 14px;
          color: #555;
        }

        .terms-link {
          background: none;
          border: none;
          color: #ea8c47;
          font-weight: 600;
          cursor: pointer;
          margin-left: 5px;
        }

        .terms-link:hover {
          text-decoration: underline;
        }

        /* Signup Button */
        .signup-btn {
          width: 100%;
          padding: 16px;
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
          margin-top: 10px;
        }

        .signup-btn:hover:not(:disabled) {
          transform: translateY(-3px);
          box-shadow: 0 15px 35px rgba(231,109,19,0.45);
        }

        .signup-btn:disabled {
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

        /* Login Link */
        .login-section {
          text-align: center;
          margin-top: 20px;
        }

        .login-text {
          color: #777;
          font-size: 14px;
        }

        .login-link {
          background: none;
          border: none;
          color: #ea8c47;
          font-weight: 600;
          cursor: pointer;
          margin-left: 5px;
          transition: color 0.3s ease;
        }

        .login-link:hover {
          color: #e76d13;
          text-decoration: underline;
        }

        @media (max-width: 768px) {
          .signup-container {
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
          
          .form-grid {
            grid-template-columns: 1fr;
          }
          
          .form-group.full-width {
            grid-column: span 1;
          }
        }
      `}</style>

      <div className="signup-container">
        {/* Left Panel - Branding */}
        <div className="left-panel">
          <div className="brand-badge">
            <div className="badge-dot"></div>
            <span>JOIN AS PG OWNER</span>
          </div>
          
          <h1>Start Your <span>PG Business</span> Journey</h1>
          
          <p>List your properties, connect with tenants, and grow your rental business with MatchMyRoom.</p>
          
          <div className="benefits-list">
            <div className="benefit-item">
              <div className="benefit-icon">
                <Home size={22} />
              </div>
              <div className="benefit-text">
                <h4>List Multiple Properties</h4>
                <p>Add and manage all your PG accommodations</p>
              </div>
            </div>
            
            <div className="benefit-item">
              <div className="benefit-icon">
                <Building size={22} />
              </div>
              <div className="benefit-text">
                <h4>Reach More Tenants</h4>
                <p>Connect with thousands of potential renters</p>
              </div>
            </div>
            
            <div className="benefit-item">
              <div className="benefit-icon">
                <CheckCircle size={22} />
              </div>
              <div className="benefit-text">
                <h4>Easy Management</h4>
                <p>Track bookings and manage requests effortlessly</p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel - Signup Form */}
        <div className="right-panel">
          <div className="form-header">
            <h2>Create PG Owner Account</h2>
            <p>
              <Building size={18} color="#ea8c47" />
              Fill in your details to get started
            </p>
            <div className="divider"></div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              {/* First Name */}
              <div className="form-group">
                <label className="form-label">First Name *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="firstName"
                    className="input-field"
                    placeholder="Enter your first name"
                    value={formData.firstName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Last Name */}
              <div className="form-group">
                <label className="form-label">Last Name *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <User size={18} />
                  </span>
                  <input
                    type="text"
                    name="lastName"
                    className="input-field"
                    placeholder="Enter your last name"
                    value={formData.lastName}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Email */}
              <div className="form-group">
                <label className="form-label">Email Address *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Mail size={18} />
                  </span>
                  <input
                    type="email"
                    name="email"
                    className="input-field"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Phone */}
              <div className="form-group">
                <label className="form-label">Phone Number *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Phone size={18} />
                  </span>
                  <input
                    type="tel"
                    name="phone"
                    className="input-field"
                    placeholder="10-digit mobile number"
                    value={formData.phone}
                    onChange={handleChange}
                    maxLength="10"
                    required
                  />
                </div>
              </div>

              {/* District */}
              <div className="form-group">
                <label className="form-label">District *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <MapPin size={18} />
                  </span>
                  <input
                    type="text"
                    name="district"
                    className="input-field"
                    placeholder="Enter your district"
                    value={formData.district}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* State */}
              <div className="form-group">
                <label className="form-label">State *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Globe size={18} />
                  </span>
                  <input
                    type="text"
                    name="state"
                    className="input-field"
                    placeholder="Enter your state"
                    value={formData.state}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Area */}
              <div className="form-group">
                <label className="form-label">Area/Locality *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Hash size={18} />
                  </span>
                  <input
                    type="text"
                    name="area"
                    className="input-field"
                    placeholder="e.g., Andheri East, Koregaon Park"
                    value={formData.area}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Full Address */}
              <div className="form-group full-width">
                <label className="form-label">Complete Address *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <FileText size={18} />
                  </span>
                  <input
                    type="text"
                    name="address"
                    className="input-field"
                    placeholder="Street address, building name, etc."
                    value={formData.address}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>

              {/* Password */}
              <div className="form-group">
                <label className="form-label">Create Password *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    className={`input-field ${!passwordMatch && formData.confirmPassword ? 'error' : ''}`}
                    placeholder="Min. 8 characters"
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

              {/* Confirm Password */}
              <div className="form-group">
                <label className="form-label">Confirm Password *</label>
                <div className="input-wrapper">
                  <span className="input-icon">
                    <Lock size={18} />
                  </span>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    className={`input-field ${!passwordMatch && formData.confirmPassword ? 'error' : ''}`}
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  <button
                    type="button"
                    className="password-toggle"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  >
                    {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                
                {/* Password Match Indicator */}
                {formData.confirmPassword && (
                  <div className="password-match-indicator">
                    {passwordMatch ? (
                      <>
                        <CheckCircle size={14} className="match-success" />
                        <span className="match-success">Passwords match</span>
                      </>
                    ) : (
                      <>
                        <span className="match-error">⚠️</span>
                        <span className="match-error">Passwords do not match</span>
                      </>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Terms and Conditions */}
            <label className="terms-checkbox">
              <input
                type="checkbox"
                name="agreeTerms"
                checked={formData.agreeTerms}
                onChange={handleChange}
              />
              <span>
                I agree to the 
                <button type="button" className="terms-link">
                  Terms of Service
                </button>
                and 
                <button type="button" className="terms-link">
                  Privacy Policy
                </button>
              </span>
            </label>

            {/* Signup Button */}
            <button 
              type="submit" 
              className="signup-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner">⏳</span>
                  Creating Account...
                </>
              ) : (
                <>
                  <Building size={18} />
                  Register as PG Owner
                  <ArrowRight size={18} />
                </>
              )}
            </button>

            {/* Login Link */}
            <div className="login-section">
              <span className="login-text">Already have a PG owner account?</span>
              <button 
                type="button" 
                className="login-link"
                onClick={() => navigate("/pgownerlogin")}
              >
                Login here
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}