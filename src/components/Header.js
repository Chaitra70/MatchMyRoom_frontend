import React, { useState, useEffect } from "react";
import { Bell, User, Search, Building } from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";

export default function Header() {
  const navigate = useNavigate();
  const location = useLocation();

  const [isLoggedIn, setIsLoggedIn] = useState(false);

  const checkLoginStatus = () => {
    const user = localStorage.getItem("user");
    
    if (user) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  };

  useEffect(() => {
    checkLoginStatus();
  }, [location]);

  const handleLogin = () => {
    navigate("/login");
  };

  const handlePgOwnerLogin = () => {
    navigate("/pgownerlogin");
  };

  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userPhone");
    setIsLoggedIn(false);
    navigate("/");
  };

  /* PROFILE BUTTON LOGIC */
  const handleProfileClick = () => {
    const user = localStorage.getItem("user");

    if (user) {
      navigate("/profile");
    } else {
      navigate("/accountaccess");
    }
  };

  return (
    <>
      <style>{`
        .header {
          height: 80px;
          background: #edc69e;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 40px;
          box-shadow: 0 8px 25px rgb(2 29 26 / 10%);
          position: fixed;
          top: 0;
          left: 0;
          width: 95%;
          z-index: 1000;
        }

        .logo-section {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .logo-box {
          width: 45px;
          height: 45px;
          background: #ea8c47;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-weight: bold;
          font-size: 20px;
        }

        .title {
          font-size: 22px;
          font-weight: 700;
          color: #e76d13;
        }

        .search-box {
          display: flex;
          align-items: center;
          background: #f8f6ea;
          padding: 10px 15px;
          border-radius: 14px;
          width: 350px;
          border: 1px solid #a4acb5;
        }

        .search-box input {
          border: none;
          outline: none;
          background: transparent;
          margin-left: 10px;
          width: 100%;
          font-size: 14px;
        }

        .right-section {
          display: flex;
          align-items: center;
          gap: 25px;
        }
          
        .profile-box {
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f8f6ea;
          padding: 8px 15px;
          border-radius: 14px;
          cursor: pointer;
          border: 1px solid #a4acb5;
          color: #ea8c47;
          font-weight: 600;
          transition: 0.3s;
        }

        .profile-box:hover {
          background: #ea8c47;
          color: white;
          transform: scale(1.05);
        }

        @media (max-width: 768px) {
          .search-box {
            display: none;
          }
        }
      `}</style>

      <div className="header">
        <div className="logo-section">
          <div className="logo-box">M</div>
          <div className="title">MatchMyRoom</div>
        </div>

        <div className="right-section">

          {/* PROFILE BUTTON */}
          <div className="profile-box" onClick={handleProfileClick}>
            <User size={18} />
            Profile
          </div>

          {/* USER LOGIN/LOGOUT BUTTON */}
          {!isLoggedIn ? (
            <div className="profile-box" onClick={handleLogin}>
              <User size={18} />
              User Login
            </div>
          ) : (
            <div className="profile-box" onClick={handleLogout}>
              Logout
            </div>
          )}

          {/* PG OWNER LOGIN BUTTON - Always Visible */}
          <div className="profile-box" onClick={handlePgOwnerLogin}>
            <Building size={18} />
            PG Owner Login
          </div>
        </div>
      </div>
    </>
  );
}