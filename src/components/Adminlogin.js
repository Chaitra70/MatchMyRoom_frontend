import { useState } from "react";
import { useNavigate } from "react-router-dom";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');

*, *::before, *::after { margin: 0; padding: 0; box-sizing: border-box; }

body, .mmr-page {
  font-family: 'Inter', sans-serif;
  min-height: 100vh;
  background: #fff7f0;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mmr-page {
  width: 100%;
  padding: 24px;
}

.mmr-card {
  background: #ffffff;
  border-radius: 20px;
  box-shadow: 0 8px 40px rgba(255, 100, 30, 0.1), 0 2px 8px rgba(0,0,0,0.06);
  width: 100%;
  max-width: 420px;
  margin: 0 auto;
  overflow: hidden;
}

.mmr-top-strip {
  height: 5px;
  background: linear-gradient(90deg, #ff6b1a, #ff9a57);
}

.mmr-card-inner { padding: 40px 36px 36px; }

.mmr-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 28px;
}

.mmr-logo-icon {
  width: 40px;
  height: 40px;
  background: #ff6b1a;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.mmr-logo-name {
  font-size: 18px;
  font-weight: 700;
  color: #1a1a1a;
}

.mmr-logo-name span { color: #ff6b1a; }

.mmr-heading {
  font-size: 24px;
  font-weight: 700;
  color: #1a1a1a;
  margin-bottom: 6px;
}

.mmr-subheading {
  font-size: 13.5px;
  color: #888;
  margin-bottom: 28px;
}

.mmr-field { margin-bottom: 18px; }

.mmr-label {
  font-size: 13px;
  font-weight: 600;
  color: #444;
  margin-bottom: 7px;
  display:block;
}

.mmr-inp-wrap { position: relative; }

.mmr-inp {
  width: 100%;
  border: 1.5px solid #e8e8e8;
  border-radius: 10px;
  background: #fafafa;
  font-size: 14px;
  padding: 12px 14px 12px 42px;
  outline: none;
}

.mmr-inp:focus {
  border-color: #ff6b1a;
  background: #fff;
}

.mmr-ico {
  position: absolute;
  left: 13px;
  top: 50%;
  transform: translateY(-50%);
  color: #ccc;
}

.mmr-eye-btn {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  background:none;
  border:none;
  cursor:pointer;
}

.mmr-error-box {
  background: #fff0f0;
  border: 1px solid #ffcccc;
  border-radius: 8px;
  padding: 10px 14px;
  margin-bottom: 16px;
  font-size: 13px;
  color: #cc0000;
}

.mmr-btn {
  width:100%;
  padding:14px;
  background:#ff6b1a;
  border:none;
  border-radius:10px;
  color:white;
  font-weight:600;
  cursor:pointer;
  font-size: 15px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.mmr-btn:disabled { opacity:.6; cursor:not-allowed }

.mmr-spinner {
  width:15px;
  height:15px;
  border:2px solid rgba(255,255,255,0.35);
  border-top-color:white;
  border-radius:50%;
  animation:spin .65s linear infinite;
  display: inline-block;
}

@keyframes spin { to { transform: rotate(360deg); } }

.mmr-footer {
  margin-top:24px;
  padding-top:20px;
  border-top:1px solid #f0f0f0;
  text-align:center;
  font-size:12px;
  color:#bbb;
}
`;

function UserIdField({ value, onChange }) {
  return (
    <div className="mmr-field">
      <label className="mmr-label">User ID</label>
      <div className="mmr-inp-wrap">
        <span className="mmr-ico">👤</span>
        <input
          className="mmr-inp"
          type="text"
          placeholder="Enter your user ID"
          value={value}
          onChange={onChange}
          autoComplete="off"
        />
      </div>
    </div>
  );
}

function PasswordField({ value, onChange }) {
  const [show, setShow] = useState(false);
  return (
    <div className="mmr-field">
      <label className="mmr-label">Password</label>
      <div className="mmr-inp-wrap">
        <span className="mmr-ico">🔒</span>
        <input
          className="mmr-inp"
          type={show ? "text" : "password"}
          placeholder="Enter your password"
          value={value}
          onChange={onChange}
          style={{ paddingRight: 44 }}
          autoComplete="off"
        />
        <button type="button" className="mmr-eye-btn" onClick={() => setShow(!show)}>
          {show ? "🙈" : "👁"}
        </button>
      </div>
    </div>
  );
}

export default function AdminLogin() {

  const [userId, setUserId] = useState("")
  const [password, setPassword] = useState("")
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState("")
  const [attempts, setAttempts] = useState(0)
  const [locked, setLocked] = useState(false)
  const [timer, setTimer] = useState(0)

  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (locked) return

    setErrorMsg("")

    if (!userId.trim() || !password.trim()) {
      setErrorMsg("Please enter both User ID and Password")
      return
    }

    setLoading(true)

    try {
      const response = await fetch("http://localhost:2006/adminlogin")
      const result = await response.json()

      console.log("API result:", result)

      if (result.success && result.data) {
        const admin = result.data

        // Support both 'userid' and 'userId' field names in Firebase
        const storedUserId = (admin.userid || admin.userId || "").toString().trim()
        const storedPassword = (admin.password || "").toString().trim()
        const enteredUserId = userId.trim()
        const enteredPassword = password.trim()

        console.log("storedUserId:", storedUserId)
        console.log("enteredUserId:", enteredUserId)
        console.log("passwordMatch:", storedPassword === enteredPassword)

        if (storedUserId === enteredUserId && storedPassword === enteredPassword) {

          // ✅ CRITICAL: Save with key "admin" — this is what AdminDashboard.jsx checks
          // AdminDashboard does: localStorage.getItem("admin")
          localStorage.setItem("admin", storedUserId)
          localStorage.setItem("adminId", storedUserId)

          setAttempts(0)
          setErrorMsg("")

          // Navigate directly without delay
          navigate("/admindashboard")

        } else {
          const newAttempts = attempts + 1
          setAttempts(newAttempts)
          setErrorMsg("Invalid username or password")

          if (newAttempts >= 5) {
            setLocked(true)
            setTimer(15)
            setErrorMsg("Too many failed attempts. Please wait 15 seconds.")

            const interval = setInterval(() => {
              setTimer(prev => {
                if (prev === 1) {
                  clearInterval(interval)
                  setLocked(false)
                  setAttempts(0)
                  setErrorMsg("")
                  return 0
                }
                return prev - 1
              })
            }, 1000)
          }
        }

      } else {
        setErrorMsg("Admin account not found. Check Firebase setup.")
      }

    } catch (err) {
      console.error("Login error:", err)
      setErrorMsg("Server error. Make sure backend is running on port 2006.")
    }

    setLoading(false)
  }

  return (
    <>
      <style>{css}</style>
      <div className="mmr-page">
        <div className="mmr-card">
          <div className="mmr-top-strip" />
          <div className="mmr-card-inner">

            <div className="mmr-logo">
              <div className="mmr-logo-icon">🏠</div>
              <div className="mmr-logo-name">Match<span>MyRoom</span></div>
            </div>

            <h1 className="mmr-heading">Admin Login</h1>
            <p className="mmr-subheading">Sign in to manage your dashboard</p>

            {errorMsg && (
              <div className="mmr-error-box">⚠️ {errorMsg}</div>
            )}

            <form onSubmit={handleSubmit}>
              <UserIdField value={userId} onChange={(e) => setUserId(e.target.value)} />
              <PasswordField value={password} onChange={(e) => setPassword(e.target.value)} />

              <button type="submit" className="mmr-btn" disabled={loading || locked}>
                {loading
                  ? <><span className="mmr-spinner" /> Signing in...</>
                  : locked
                  ? `Try again in ${timer}s`
                  : "Login"}
              </button>
            </form>

            <div className="mmr-footer">© 2025 MatchMyRoom · All rights reserved</div>
          </div>
        </div>
      </div>
    </>
  )
}