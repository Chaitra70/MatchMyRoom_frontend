import React from "react";
import { useNavigate } from "react-router-dom";
import { LogIn } from "lucide-react";

export default function AccountAccess() {
  const navigate = useNavigate();

  return (
    <div className="account-access-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&display=swap');

        *{
          box-sizing:border-box;
          margin:0;
          padding:0;
        }

        .account-access-page{
          min-height:100vh;
          display:flex;
          justify-content:center;
          align-items:center;
          background: #f8f6ea;
          font-family:'DM Sans',sans-serif;
        }

        .account-card{
          width:360px;
          background:#ffffff;
          padding:32px;
          border-radius:18px;
          text-align:center;
          box-shadow:0 22px 40px rgba(0,0,0,0.35);
          animation:fadeUp .5s ease;
        }

        @keyframes fadeUp{
          from{
            opacity:0;
            transform:translateY(25px);
          }
          to{
            opacity:1;
            transform:translateY(0);
          }
        }

        .icon-box{
          width:70px;
          height:70px;
          border-radius:50%;
          margin:auto;
          margin-bottom:18px;
          background:linear-gradient(135deg,#ea8c47,#e76d13);
          display:flex;
          align-items:center;
          justify-content:center;
          color:white;
          box-shadow:0 10px 25px rgba(231,109,19,0.35);
        }

        .account-card h3{
          font-size:22px;
          margin-bottom:8px;
          color:#111;
        }

        .account-card p{
          font-size:14px;
          color:#777;
          margin-bottom:26px;
        }

        .login-redirect-btn{
          width:100%;
          background:linear-gradient(135deg,#ea8c47,#e76d13);
          color:#fff;
          border:none;
          padding:14px;
          border-radius:12px;
          font-size:15px;
          font-weight:600;
          cursor:pointer;
          display:flex;
          align-items:center;
          justify-content:center;
          gap:8px;
          transition:all .25s ease;
          box-shadow:0 8px 24px rgba(231,109,19,0.35);
        }

        .login-redirect-btn:hover{
          transform:translateY(-2px);
          box-shadow:0 14px 32px rgba(231,109,19,0.45);
        }

      `}</style>

      <div className="account-card">

        <div className="icon-box">
          <LogIn size={28}/>
        </div>

        <h3>Account Access</h3>
        <p>Please login to access your profile</p>

        <button
          className="login-redirect-btn"
          onClick={() => navigate("/login")}
        >
          <LogIn size={18}/> Go to Login
        </button>

      </div>
    </div>
  );
}