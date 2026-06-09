import React, { useEffect, useState } from "react";
import {
  Home,
  Search,
  Users,
  PlusCircle,
  Bell,
  BookOpen,
  Heart,
  Settings,
  LogOut,
  LogIn,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

export default function Sidebar() {
  const navigate = useNavigate();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [showLoginPrompt, setShowLoginPrompt] = useState(false);
  const [promptMessage, setPromptMessage] = useState("");

  // ✅ Check login status
  useEffect(() => {
    const user = localStorage.getItem("user");
    if (user) {
      setIsLoggedIn(true);
    } else {
      setIsLoggedIn(false);
    }
  }, []);

  // ✅ Logout function
  const handleLogout = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("userPhone");
    setIsLoggedIn(false);
    navigate("/login");
  };

  // ✅ Handle Add Room Details click
  const handleAddRoomClick = () => {
    if (isLoggedIn) {
      navigate("/addroommate");
    } else {
      setPromptMessage("Please login first to add room details");
      setShowLoginPrompt(true);
    }
  };

  // ✅ Handle Find Roommate click
  const handleFindRoommateClick = () => {
    if (isLoggedIn) {
      navigate("/findroommate");
    } else {
      setPromptMessage("Please login first to find roommates");
      setShowLoginPrompt(true);
    }
  };

    // ✅ Handle Find Roommate click
  const handleRoommateRequest = () => {
    if (isLoggedIn) {
      navigate("/roommaterequest");
    } else {
      setPromptMessage("Please login first to see roommates requests");
      setShowLoginPrompt(true);
    }
  };

  const handleMyBooking = () => {
    if (isLoggedIn) {
      navigate("/mybookings");
    } 
  };

 const handleSavedPg = () => {
    if (isLoggedIn) {
      navigate("/savedpg");
    } 
  };

  // ✅ Close prompt
  const closePrompt = () => {
    setShowLoginPrompt(false);
    setPromptMessage("");
  };

  return (
    <>
      <style>{`
        .sidebar {
          width: 260px;
          background: #fcfbfa;
          border-right: 1px solid #edddd0;
          box-shadow: 4px 0 20px rgba(0,0,0,0.05);
          display: flex;
          flex-direction: column;
          min-height: 100vh;
          position: relative;
        }

        .menu {
          flex: 1;
          padding-top: 30px;
        }

        .menu-item {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 14px 25px;
          cursor: pointer;
          color: #ea8c47;
          font-weight: 500;
          transition: all 0.3s ease;
          border-left: 4px solid transparent;
        }

        .menu-item:hover {
          background: #f8f6ea;
          padding-left: 35px;
          border-left: 4px solid #ea8c47;
        }
        
        /* Login Prompt Modal */
        .prompt-overlay {
          position: fixed;
          top: 0;
          left: 0;
          right: 0;
          bottom: 0;
          background: rgba(0, 0, 0, 0.5);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1000;
          animation: fadeIn 0.3s ease;
        }
        
        @keyframes fadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        
        .prompt-modal {
          background: white;
          border-radius: 18px;
          padding: 30px;
          max-width: 400px;
          width: 90%;
          text-align: center;
          box-shadow: 0 22px 40px rgba(0,0,0,0.35);
          animation: slideUp 0.3s ease;
        }
        
        @keyframes slideUp {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .prompt-icon {
          width: 70px;
          height: 70px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 20px;
          color: white;
          box-shadow: 0 10px 25px rgba(231,109,19,0.35);
        }
        
        .prompt-modal h3 {
          font-size: 22px;
          margin-bottom: 10px;
          color: #111;
        }
        
        .prompt-modal p {
          font-size: 14px;
          color: #777;
          margin-bottom: 25px;
        }
        
        .prompt-buttons {
          display: flex;
          gap: 15px;
          justify-content: center;
        }
        
        .prompt-btn-primary {
          padding: 12px 25px;
          background: linear-gradient(135deg, #ea8c47, #e76d13);
          color: white;
          border: none;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          box-shadow: 0 8px 24px rgba(231,109,19,0.35);
          flex: 1;
        }
        
        .prompt-btn-primary:hover {
          transform: translateY(-2px);
          box-shadow: 0 14px 32px rgba(231,109,19,0.45);
        }
        
        .prompt-btn-secondary {
          padding: 12px 25px;
          background: transparent;
          color: #777;
          border: 2px solid #edddd0;
          border-radius: 12px;
          font-size: 15px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.25s ease;
          flex: 1;
        }
        
        .prompt-btn-secondary:hover {
          border-color: #ea8c47;
          color: #ea8c47;
          transform: translateY(-2px);
        }
      `}</style>

      <div className="sidebar">
        <div className="menu">
          <div className="menu-item" onClick={() => navigate("/")}>
            <Home size={18}/> Home
          </div>
          <div className="menu-item" onClick={handleFindRoommateClick}>
            <Users size={18}/> Find Roommate
          </div>
          <div className="menu-item" onClick={handleAddRoomClick}>
            <PlusCircle size={18}/> Add Roommate Details
          </div>
          <div className="menu-item" onClick={handleRoommateRequest}>
            <Bell size={18}/> Roommate Requests
          </div>
          <div className="menu-item" onClick={handleMyBooking} >
            <BookOpen size={18}/> My Bookings
          </div>
          <div className="menu-item" onClick={handleSavedPg} >
            <Heart size={18}/> Saved PG
          </div>
          {/* <div className="menu-item"><Settings size={18}/> Settings</div> */}

          {/* ✅ Conditional Button */}
          {isLoggedIn ? (
            <div className="menu-item logout" onClick={handleLogout}>
              <LogOut size={18}/> Logout
            </div>
          ) : (
            <div className="menu-item logout" onClick={() => navigate("/login")}>
              <LogIn size={18}/> Login
            </div>
          )}
        </div>
      </div>

      {/* ✅ Login Prompt Modal */}
      {showLoginPrompt && (
        <div className="prompt-overlay" onClick={closePrompt}>
          <div className="prompt-modal" onClick={(e) => e.stopPropagation()}>
            <div className="prompt-icon">
              <LogIn size={28} />
            </div>
            <h3>Login Required</h3>
            <p>{promptMessage}</p>
            <div className="prompt-buttons">
              <button 
                className="prompt-btn-secondary" 
                onClick={closePrompt}
              >
                Cancel
              </button>
              <button 
                className="prompt-btn-primary" 
                onClick={() => {
                  closePrompt();
                  navigate("/login");
                }}
              >
                Go to Login
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}