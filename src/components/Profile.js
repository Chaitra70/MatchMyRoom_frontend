import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  User, Phone, Calendar, MapPin, LogOut, Mail, 
  Award, Shield, Clock
} from "lucide-react";

export default function Profile() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const userPhone = localStorage.getItem("userPhone");
    const isLoggedIn = localStorage.getItem("user");

    if (!isLoggedIn || !userPhone) {
      navigate("/accountaccess");
      return;
    }

    const fetchUserProfile = async () => {
      try {
        setLoading(true);
        const response = await fetch(`http://localhost:2006/get-user?phone=${encodeURIComponent(userPhone)}`);

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        if (data.success) {
          setProfile(data.user);
        } else {
          setError(data.message || "User not found");
        }
      } catch (err) {
        console.error("Fetch error:", err);
        setError("Failed to load profile. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userPhone");
    navigate("/");
  };

  if (loading) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        background: "#f8f6ea", 
        display: "flex", 
        justifyContent: "center", 
        alignItems: "center",
        fontFamily: "'DM Sans', sans-serif"
      }}>
        <div style={{ textAlign: "center", color: "#111" }}>
          <div style={{ 
            width: "50px", 
            height: "50px", 
            border: "3px solid rgba(234, 140, 71, 0.2)", 
            borderTop: "3px solid #ea8c47", 
            borderRadius: "50%", 
            animation: "spin 1s linear infinite",
            margin: "0 auto 20px"
          }} />
          <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }`}</style>
          <p style={{ fontSize: "18px", fontWeight: "500", color: "#777" }}>Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={{ 
        minHeight: "100vh", 
        background: "#f8f6ea", 
        display: "flex", 
        flexDirection: "column", 
        justifyContent: "center", 
        alignItems: "center", 
        gap: "20px",
        fontFamily: "'DM Sans', sans-serif",
        padding: "20px"
      }}>
        <div style={{ 
          background: "#ffffff", 
          padding: "40px", 
          borderRadius: "18px", 
          textAlign: "center",
          maxWidth: "400px",
          boxShadow: "0 22px 40px rgba(0,0,0,0.35)"
        }}>
          <div style={{ 
            width: "80px", 
            height: "80px", 
            background: "#f0f0f0", 
            borderRadius: "50%", 
            display: "flex", 
            alignItems: "center", 
            justifyContent: "center",
            margin: "0 auto 20px"
          }}>
            <span style={{ fontSize: "40px" }}>😕</span>
          </div>
          <h2 style={{ color: "#111", marginBottom: "10px", fontSize: "22px" }}>Oops! Something went wrong</h2>
          <p style={{ color: "#ef4444", marginBottom: "25px", fontSize: "14px" }}>{error}</p>
          <button 
            onClick={() => navigate("/accountaccess")} 
            style={{ 
              padding: "14px 30px", 
              background: "linear-gradient(135deg, #ea8c47, #e76d13)", 
              color: "#fff", 
              border: "none", 
              borderRadius: "12px", 
              cursor: "pointer",
              fontSize: "15px",
              fontWeight: "600",
              transition: "all 0.25s ease",
              boxShadow: "0 8px 24px rgba(231,109,19,0.35)"
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = "translateY(-2px)";
              e.target.style.boxShadow = "0 14px 32px rgba(231,109,19,0.45)";
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = "translateY(0)";
              e.target.style.boxShadow = "0 8px 24px rgba(231,109,19,0.35)";
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  if (!profile) {
    return null;
  }

  return (
    <div className="profile-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&display=swap');

        * {
          margin: 0;
          padding: 0;
          box-sizing: border-box;
        }

        .profile-page {
          min-height: 100vh;
          background: #f8f6ea;
          font-family: 'DM Sans', sans-serif;
          padding: 30px 20px;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .profile-wrapper {
          max-width: 1100px;
          width: 100%;
          animation: fadeIn 0.5s ease;
        }

        @keyframes fadeIn {
          from {
            opacity: 0;
            transform: translateY(25px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        /* Cover Section */
        .cover-section {
          background: #ffffff;
          border-radius: 18px 18px 18px 18px;
          padding: 40px 40px 100px 40px;
          position: relative;
          margin-bottom: -60px;
          box-shadow: 0 22px 40px rgba(0,0,0,0.35);
        }

        .cover-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          color: #111;
          flex-wrap: wrap;
          gap: 20px;
        }

        .greeting h1 {
          font-size: 32px;
          font-weight: 600;
          margin-bottom: 5px;
          color: #111;
        }

        .greeting p {
          font-size: 16px;
          color: #777;
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .badge-container {
          display: flex;
          gap: 15px;
          flex-wrap: wrap;
        }

        .badge {
          background: #f8f6ea;
          padding: 10px 20px;
          border-radius: 50px;
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 14px;
          font-weight: 500;
          border: 1px solid rgba(234, 140, 71, 0.2);
          color: #777;
        }

        .badge svg {
          color: #ea8c47;
        }

        /* Profile Card */
        .profile-card {
          background: #ffffff;
          border-radius: 18px;
          padding: 30px;
          box-shadow: 0 22px 40px rgba(0,0,0,0.35);
          position: relative;
          z-index: 10;
        }

        .profile-header {
          display: flex;
          gap: 30px;
          margin-bottom: 30px;
          flex-wrap: wrap;
        }

        .avatar-section {
          position: relative;
        }

        .avatar-large {
          width: 130px;
          height: 130px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 50px;
          font-weight: 600;
          color: white;
          box-shadow: 0 10px 25px rgba(231,109,19,0.35);
          border: 4px solid #ffffff;
        }

        .profile-title {
          flex: 1;
        }

        .profile-title h2 {
          font-size: 32px;
          font-weight: 600;
          color: #111;
          margin-bottom: 5px;
        }

        .profile-title .phone-display {
          color: #777;
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 15px;
        }

        /* Info Grid */
        .info-grid {
          display: grid;
          grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
          gap: 20px;
          margin: 30px 0;
        }

        .info-card-modern {
          background: #f8f6ea;
          border-radius: 18px;
          padding: 20px;
          transition: all 0.3s;
          border: 1px solid rgba(234, 140, 71, 0.1);
        }

        .info-card-modern:hover {
          transform: translateY(-5px);
          box-shadow: 0 15px 30px rgba(0,0,0,0.1);
          border-color: #ea8c47;
        }

        .info-card-header {
          display: flex;
          align-items: center;
          gap: 15px;
          margin-bottom: 15px;
        }

        .info-card-icon {
          width: 45px;
          height: 45px;
          background: linear-gradient(135deg, #ea8c47 0%, #e76d13 100%);
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          box-shadow: 0 5px 15px rgba(231,109,19,0.2);
        }

        .info-card-header h3 {
          font-size: 16px;
          font-weight: 600;
          color: #777;
        }

        .info-card-value {
          font-size: 18px;
          font-weight: 600;
          color: #111;
          padding-left: 60px;
          word-break: break-word;
        }

        .empty-value-modern {
          color: #aaa;
          font-style: italic;
          font-weight: 400;
        }

        /* Action Buttons */
        .action-section {
          display: flex;
          gap: 15px;
          justify-content: flex-end;
          margin-top: 30px;
          flex-wrap: wrap;
        }

        .btn-logout {
          padding: 14px 30px;
          background: #fff1f0;
          color: #ef4444;
          border: 2px solid #ef4444;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 10px;
          transition: all 0.25s ease;
        }

        .btn-logout:hover {
          background: #ef4444;
          color: white;
          border-color: #ef4444;
          transform: translateY(-2px);
          box-shadow: 0 8px 24px rgba(239, 68, 68, 0.35);
        }

        @media (max-width: 768px) {
          .cover-section {
            padding: 30px 20px 80px 20px;
          }
          
          .cover-content {
            flex-direction: column;
            align-items: flex-start;
          }
          
          .profile-header {
            flex-direction: column;
            align-items: center;
            text-align: center;
          }
          
          .profile-title {
            text-align: center;
          }
          
          .action-section {
            justify-content: center;
          }
          
          .info-card-value {
            padding-left: 0;
            text-align: center;
          }
          
          .info-card-header {
            justify-content: center;
          }
        }
      `}</style>

      <div className="profile-wrapper">
        {/* Cover Section */}
        <div className="cover-section">
          <div className="cover-content">
            <div className="greeting">
              <h1>Welcome back, {profile.name?.split(' ')[0] || 'User'}!</h1>
              <p>
                <Clock size={16} />
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}
              </p>
            </div>
            <div className="badge-container">
              <div className="badge">
                <Award size={16} />
                Premium Member
              </div>
              <div className="badge">
                <Shield size={16} />
                Verified Account
              </div>
            </div>
          </div>
        </div>

        {/* Main Profile Card */}
        <div className="profile-card">
          <div className="profile-header">
            <div className="avatar-section">
              <div className="avatar-large">
                {profile.name ? profile.name.charAt(0).toUpperCase() : "U"}
              </div>
            </div>

            <div className="profile-title">
              <h2>{profile.name || "User"}</h2>
              <div className="phone-display">
                <Phone size={16} />
                {profile.phone}
              </div>
            </div>
          </div>

          {/* Info Grid */}
          <div className="info-grid">
            <div className="info-card-modern">
              <div className="info-card-header">
                <div className="info-card-icon">
                  <Mail size={20} />
                </div>
                <h3>Email Address</h3>
              </div>
              <div className="info-card-value">
                {profile.email || <span className="empty-value-modern">Not provided</span>}
              </div>
            </div>

            <div className="info-card-modern">
              <div className="info-card-header">
                <div className="info-card-icon">
                  <Calendar size={20} />
                </div>
                <h3>Date of Birth</h3>
              </div>
              <div className="info-card-value">
                {profile.dob || <span className="empty-value-modern">Not provided</span>}
              </div>
            </div>

            <div className="info-card-modern">
              <div className="info-card-header">
                <div className="info-card-icon">
                  <User size={20} />
                </div>
                <h3>Gender</h3>
              </div>
              <div className="info-card-value">
                {profile.gender || <span className="empty-value-modern">Not specified</span>}
              </div>
            </div>

            <div className="info-card-modern">
              <div className="info-card-header">
                <div className="info-card-icon">
                  <MapPin size={20} />
                </div>
                <h3>Location</h3>
              </div>
              <div className="info-card-value">
                {profile.location || <span className="empty-value-modern">Not provided</span>}
              </div>
            </div>
          </div>

          {/* Action Buttons - Only Logout */}
          <div className="action-section">
            <button className="btn-logout" onClick={handleLogout}>
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}