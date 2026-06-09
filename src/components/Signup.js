import React, { useState, useEffect } from "react";
import { User, Eye, EyeOff, MapPin, Wifi, Star, ChevronLeft, ChevronRight, Shield, Zap, Home } from "lucide-react";

/* ─── Sample PG listings shown on the left panel ─── */
const PG_LISTINGS = [
  {
    id: 1,
    name: "Sunrise Premium PG",
    location: "Koramangala, Bangalore",
    price: "₹7,500",
    rating: 4.8,
    reviews: 124,
    tag: "Most Popular",
    tagColor: "#ea8c47",
    amenities: ["WiFi", "AC", "Meals"],
    img: "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?w=600&q=80",
    accent: "#ea8c47",
  },
  {
    id: 2,
    name: "Green Nest Girls PG",
    location: "HSR Layout, Bangalore",
    price: "₹6,200",
    rating: 4.6,
    reviews: 89,
    tag: "Girls Only",
    tagColor: "#e76d13",
    amenities: ["WiFi", "Security", "Laundry"],
    img: "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=600&q=80",
    accent: "#e76d13",
  },
  {
    id: 3,
    name: "Metro Stay Co-living",
    location: "Indiranagar, Bangalore",
    price: "₹9,000",
    rating: 4.9,
    reviews: 203,
    tag: "Premium",
    tagColor: "#c2540e",
    amenities: ["WiFi", "Gym", "AC", "Meals"],
    img: "https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600&q=80",
    accent: "#c2540e",
  },
];

const FEATURES = [
  { icon: Shield, text: "Verified listings only" },
  { icon: Zap,    text: "Instant booking" },
  { icon: Home,   text: "5,000+ PGs nationwide" },
];

export default function Signup() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
    dob: "",
    gender: "",
    location: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [activeCard, setActiveCard] = useState(0);

  /* Auto-cycle PG cards */
  useEffect(() => {
    const t = setInterval(() => setActiveCard(c => (c + 1) % PG_LISTINGS.length), 3800);
    return () => clearInterval(t);
  }, []);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.password !== formData.confirmPassword) {
      alert("Passwords do not match!");
      return;
    }
    try {
      const response = await fetch("http://localhost:2006/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: formData.name,
          phone: formData.phone,
          email: formData.email || null,
          dob: formData.dob,
          gender: formData.gender,
          location: formData.location,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
        }),
      });
      const data = await response.json();
      if (data.success) {
        alert("Account Created Successfully!");
        window.location.href = "/login";
      } else {
        alert(data.message);
      }
    } catch (err) {
      alert("Server error. Please try again.");
    }
  };

  const pg = PG_LISTINGS[activeCard];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,600;9..144,700;9..144,900&display=swap');

        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

        :root {
          --or1:     #ea8c47;
          --or2:     #e76d13;
          --or3:     #c2540e;
          --or-lt:   #fff7ed;
          --or-md:   #fde5c8;
          --or-glow: rgba(234,140,71,0.24);
          --bg:      #faf8f4;
          --surface: #ffffff;
          --ink:     #18110a;
          --ink2:    #3d2b1a;
          --muted:   #a8917a;
          --border:  #e8d9c8;
          --panel-bg: #1a1008;
          --sh-card: 0 32px 80px rgba(30,10,0,0.14), 0 4px 16px rgba(30,10,0,0.06);
        }

        body {
          font-family: 'Plus Jakarta Sans', sans-serif;
          background: var(--bg);
          min-height: 100vh;
        }

        /* ══════════════════════════════════
           OUTER WRAPPER
        ══════════════════════════════════ */
        .su-wrapper {
          min-height: 100vh;
          display: flex;
          align-items: stretch;
          background: var(--bg);
        }

        /* ══════════════════════════════════
           LEFT PANEL  — PG showcase
        ══════════════════════════════════ */
        .su-left {
          width: 52%;
          background: var(--panel-bg);
          position: sticky;
          top: 0;
          height: 100vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        /* full-bleed photo */
        .su-left-photo {
          position: absolute;
          inset: 0;
          background-size: cover;
          background-position: center;
          transition: background-image 0.8s ease;
        }

        /* dark gradient overlay */
        .su-left-overlay {
          position: absolute;
          inset: 0;
          background:
            linear-gradient(to bottom,
              rgba(20,8,0,0.35) 0%,
              rgba(20,8,0,0.10) 30%,
              rgba(20,8,0,0.55) 65%,
              rgba(15,5,0,0.92) 100%
            );
        }

        /* content on top of photo */
        .su-left-content {
          position: relative;
          z-index: 2;
          display: flex;
          flex-direction: column;
          height: 100%;
          padding: 36px 40px 40px;
        }

        /* brand top-left */
        .su-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-bottom: auto;
        }
        .su-brand-mark {
          width: 38px; height: 38px;
          background: linear-gradient(135deg, var(--or1), var(--or3));
          border-radius: 10px;
          display: grid; place-items: center;
          font-size: 18px;
          box-shadow: 0 4px 16px var(--or-glow);
        }
        .su-brand-name {
          font-family: 'Fraunces', serif;
          font-size: 20px; font-weight: 900;
          color: #fff; letter-spacing: -0.5px;
        }
        .su-brand-name em { font-style: normal; color: var(--or1); }

        /* feature pills */
        .su-features {
          display: flex;
          flex-direction: column;
          gap: 10px;
          margin-bottom: 28px;
        }
        .su-feature {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 13px;
          font-weight: 600;
          color: rgba(255,255,255,0.82);
        }
        .su-feature-ic {
          width: 30px; height: 30px;
          border-radius: 8px;
          background: rgba(234,140,71,0.22);
          border: 1px solid rgba(234,140,71,0.35);
          display: grid; place-items: center;
          color: var(--or1);
          flex-shrink: 0;
        }

        /* PG card */
        .su-pg-card {
          background: rgba(255,255,255,0.09);
          backdrop-filter: blur(18px);
          -webkit-backdrop-filter: blur(18px);
          border: 1px solid rgba(255,255,255,0.14);
          border-radius: 20px;
          padding: 20px 22px;
          animation: cardSlideUp 0.5s cubic-bezier(.22,1,.36,1) both;
        }
        @keyframes cardSlideUp {
          from { opacity:0; transform:translateY(20px); }
          to   { opacity:1; transform:translateY(0); }
        }

        .su-pg-tag {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
          text-transform: uppercase;
          padding: 3px 10px;
          border-radius: 20px;
          margin-bottom: 12px;
          color: #fff;
        }

        .su-pg-name {
          font-family: 'Fraunces', serif;
          font-size: 22px; font-weight: 900;
          color: #fff; margin-bottom: 6px;
          line-height: 1.2;
        }

        .su-pg-loc {
          display: flex; align-items: center; gap: 5px;
          font-size: 13px; color: rgba(255,255,255,0.65);
          font-weight: 500; margin-bottom: 14px;
        }

        .su-pg-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          flex-wrap: wrap;
          gap: 10px;
        }

        .su-pg-price {
          font-family: 'Fraunces', serif;
          font-size: 26px; font-weight: 900;
          color: var(--or1);
          line-height: 1;
        }
        .su-pg-price span {
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-size: 12px; font-weight: 600;
          color: rgba(255,255,255,0.5);
        }

        .su-pg-rating {
          display: flex; align-items: center; gap: 5px;
          font-size: 13px; font-weight: 700; color: #fff;
        }
        .su-pg-rating svg { color: #facc15; }

        .su-pg-amenities {
          display: flex; gap: 7px; flex-wrap: wrap; margin-top: 14px;
        }
        .su-pg-amenity {
          font-size: 11px; font-weight: 700;
          padding: 4px 10px; border-radius: 20px;
          background: rgba(255,255,255,0.10);
          border: 1px solid rgba(255,255,255,0.18);
          color: rgba(255,255,255,0.75);
          display: flex; align-items: center; gap: 4px;
        }

        /* dots */
        .su-dots {
          display: flex; gap: 7px; margin-top: 16px; justify-content: center;
        }
        .su-dot {
          width: 6px; height: 6px; border-radius: 50%;
          background: rgba(255,255,255,0.28);
          cursor: pointer; transition: all 0.25s;
        }
        .su-dot.on {
          background: var(--or1);
          width: 22px; border-radius: 4px;
          box-shadow: 0 0 8px var(--or-glow);
        }

        /* arrows */
        .su-arrows {
          display: flex; gap: 8px; position: absolute;
          bottom: 42px; right: 40px;
        }
        .su-arrow {
          width: 36px; height: 36px; border-radius: 50%;
          background: rgba(255,255,255,0.12);
          border: 1px solid rgba(255,255,255,0.2);
          color: #fff; display: grid; place-items: center;
          cursor: pointer; transition: all 0.18s; backdrop-filter: blur(6px);
        }
        .su-arrow:hover {
          background: var(--or1); border-color: var(--or1);
          transform: scale(1.1);
        }

        /* ══════════════════════════════════
           RIGHT PANEL  — form
        ══════════════════════════════════ */
        .su-right {
          width: 48%;
          overflow-y: auto;
          padding: 48px 52px 52px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-height: 100vh;
        }

        /* header */
        .su-form-header { margin-bottom: 32px; }
        .su-form-eyebrow {
          font-size: 11px; font-weight: 800;
          letter-spacing: 2px; text-transform: uppercase;
          color: var(--or1); margin-bottom: 8px;
        }
        .su-form-title {
          font-family: 'Fraunces', serif;
          font-size: 34px; font-weight: 900;
          color: var(--ink); letter-spacing: -1px;
          line-height: 1.1; margin-bottom: 8px;
        }
        .su-form-sub {
          font-size: 14px; color: var(--muted); font-weight: 500;
        }

        /* divider */
        .f-divider {
          display: flex; align-items: center; gap: 12px;
          margin: 22px 0 4px;
        }
        .f-divider-line {
          flex: 1; height: 1.5px;
          background: var(--border); border-radius: 4px;
        }
        .f-divider-txt {
          font-size: 10px; font-weight: 800;
          letter-spacing: 1.5px; text-transform: uppercase;
          color: var(--muted); white-space: nowrap;
        }

        /* grid */
        .f-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0 16px; }

        /* labels */
        label {
          display: block;
          margin-top: 16px;
          margin-bottom: 6px;
          font-size: 11px;
          font-weight: 800;
          color: var(--ink2);
          letter-spacing: 0.9px;
          text-transform: uppercase;
        }

        .opt-badge {
          display: inline-block;
          font-size: 9px; font-weight: 700;
          letter-spacing: 1px; text-transform: uppercase;
          background: var(--or-md); color: var(--or2);
          padding: 1px 7px; border-radius: 20px;
          margin-left: 6px; vertical-align: middle;
        }

        /* inputs */
        input, select {
          width: 100%;
          padding: 12px 14px;
          border-radius: 11px;
          border: 1.5px solid var(--border);
          font-size: 14px;
          font-family: 'Plus Jakarta Sans', sans-serif;
          font-weight: 500;
          color: var(--ink);
          background: var(--bg);
          outline: none;
          transition: all 0.18s;
          appearance: none;
        }
        input::placeholder { color: #c9b8a8; }
        input:focus, select:focus {
          border-color: var(--or1);
          background: #fff;
          box-shadow: 0 0 0 3px var(--or-glow);
        }

        /* password */
        .pw-wrap { position: relative; }
        .pw-wrap input { padding-right: 46px; }
        .eye-icon {
          position: absolute; right: 14px; top: 50%;
          transform: translateY(-50%);
          cursor: pointer; color: var(--or1);
          display: flex; align-items: center;
          transition: all 0.15s; padding: 4px;
        }
        .eye-icon:hover { color: var(--or2); transform: translateY(-50%) scale(1.15); }

        /* submit */
        .su-submit {
          width: 100%;
          padding: 15px;
          margin-top: 28px;
          background: linear-gradient(135deg, var(--or1), var(--or2));
          color: #fff;
          border: none;
          border-radius: 13px;
          font-family: 'Fraunces', serif;
          font-size: 16px; font-weight: 900;
          letter-spacing: -0.2px;
          cursor: pointer;
          transition: all 0.22s cubic-bezier(.34,1.56,.64,1);
          box-shadow: 0 8px 28px var(--or-glow);
          position: relative; overflow: hidden;
        }
        .su-submit::after {
          content:''; position:absolute; inset:0;
          background: linear-gradient(135deg, rgba(255,255,255,0.15), transparent);
          opacity:0; transition: opacity 0.2s;
        }
        .su-submit:hover {
          transform: translateY(-2px) scale(1.01);
          box-shadow: 0 14px 38px rgba(234,140,71,0.40);
        }
        .su-submit:hover::after { opacity:1; }
        .su-submit:active { transform: scale(0.99); }

        /* login link */
        .su-login-link {
          text-align: center;
          margin-top: 22px;
          font-size: 14px;
          color: var(--muted);
          font-weight: 500;
        }
        .su-login-link span {
          color: var(--or2); font-weight: 700;
          cursor: pointer; border-bottom: 1.5px solid transparent;
          transition: all 0.15s;
        }
        .su-login-link span:hover {
          color: var(--or3); border-bottom-color: var(--or3);
        }

        /* stagger */
        .fa { animation: faIn 0.4s cubic-bezier(.22,1,.36,1) both; }
        .fa:nth-child(1)  { animation-delay: 0.05s; }
        .fa:nth-child(2)  { animation-delay: 0.10s; }
        .fa:nth-child(3)  { animation-delay: 0.15s; }
        .fa:nth-child(4)  { animation-delay: 0.20s; }
        .fa:nth-child(5)  { animation-delay: 0.25s; }
        .fa:nth-child(6)  { animation-delay: 0.30s; }
        .fa:nth-child(7)  { animation-delay: 0.35s; }
        .fa:nth-child(8)  { animation-delay: 0.40s; }
        .fa:nth-child(9)  { animation-delay: 0.45s; }
        @keyframes faIn {
          from { opacity:0; transform:translateY(12px); }
          to   { opacity:1; transform:translateY(0); }
        }

        /* responsive */
        @media (max-width: 900px) {
          .su-left  { display: none; }
          .su-right { width: 100%; padding: 36px 24px 48px; }
        }
        @media (max-width: 480px) {
          .f-grid { grid-template-columns: 1fr; gap: 0; }
          .su-right { padding: 28px 18px 40px; }
        }
      `}</style>

      <div className="su-wrapper">

        {/* ════════════════════════════════
            LEFT — PG SHOWCASE PANEL
        ════════════════════════════════ */}
        <div className="su-left">
          {/* Background photo */}
          <div
            className="su-left-photo"
            style={{ backgroundImage: `url(${pg.img})` }}
            key={pg.id}
          />
          <div className="su-left-overlay" />

          <div className="su-left-content">

            {/* Brand */}
            <div className="su-brand">
              <div className="su-brand-mark">🏠</div>
              <div className="su-brand-name">Match<em>MyRoom</em></div>
            </div>

            {/* Feature list */}
            <div className="su-features">
              {FEATURES.map(({ icon: Icon, text }) => (
                <div className="su-feature" key={text}>
                  <div className="su-feature-ic"><Icon size={14} /></div>
                  {text}
                </div>
              ))}
            </div>

            {/* PG Card */}
            <div className="su-pg-card" key={`card-${activeCard}`}>
              <div
                className="su-pg-tag"
                style={{ background: pg.tagColor + "33", border: `1px solid ${pg.tagColor}66`, color: pg.tagColor }}
              >
                ✦ {pg.tag}
              </div>

              <div className="su-pg-name">{pg.name}</div>

              <div className="su-pg-loc">
                <MapPin size={13} />{pg.location}
              </div>

              <div className="su-pg-row">
                <div>
                  <div className="su-pg-price">
                    {pg.price} <span>/ month</span>
                  </div>
                </div>
                <div className="su-pg-rating">
                  <Star size={14} fill="#facc15" />
                  {pg.rating}
                  <span style={{ color:"rgba(255,255,255,0.45)", fontWeight:500 }}>
                    ({pg.reviews})
                  </span>
                </div>
              </div>

              <div className="su-pg-amenities">
                {pg.amenities.map(a => (
                  <span className="su-pg-amenity" key={a}>
                    <Wifi size={10} /> {a}
                  </span>
                ))}
              </div>

              {/* Dots */}
              <div className="su-dots">
                {PG_LISTINGS.map((_, i) => (
                  <div
                    key={i}
                    className={`su-dot ${i === activeCard ? "on" : ""}`}
                    onClick={() => setActiveCard(i)}
                  />
                ))}
              </div>
            </div>

            {/* Arrow nav */}
            <div className="su-arrows">
              <div className="su-arrow"
                onClick={() => setActiveCard(c => (c - 1 + PG_LISTINGS.length) % PG_LISTINGS.length)}>
                <ChevronLeft size={16} />
              </div>
              <div className="su-arrow"
                onClick={() => setActiveCard(c => (c + 1) % PG_LISTINGS.length)}>
                <ChevronRight size={16} />
              </div>
            </div>

          </div>
        </div>

        {/* ════════════════════════════════
            RIGHT — SIGNUP FORM
        ════════════════════════════════ */}
        <div className="su-right">
          <div className="su-form-header">
            <div className="su-form-eyebrow">Get started for free</div>
            <div className="su-form-title">Create Account</div>
            <div className="su-form-sub">Join thousands finding their perfect PG today</div>
          </div>

          <form onSubmit={handleSubmit}>

            {/* Personal Info */}
            <div className="f-divider">
              <div className="f-divider-line" />
              <div className="f-divider-txt">Personal Info</div>
              <div className="f-divider-line" />
            </div>

            <div className="f-grid">
              <div className="fa">
                <label>Full Name</label>
                <input type="text" name="name" required placeholder="Arjun Mehta"
                  value={formData.name} onChange={handleChange} />
              </div>
              <div className="fa">
                <label>Phone Number</label>
                <input type="tel" name="phone" required placeholder="+91 98765 43210"
                  value={formData.phone} onChange={handleChange} />
              </div>
            </div>

            <div className="fa">
              <label>Email Address <span className="opt-badge">Optional</span></label>
              <input type="email" name="email" placeholder="you@example.com"
                value={formData.email} onChange={handleChange} />
            </div>

            <div className="f-grid">
              <div className="fa">
                <label>Date of Birth</label>
                <input type="date" name="dob" required
                  value={formData.dob} onChange={handleChange} />
              </div>
              <div className="fa">
                <label>Gender</label>
                <select name="gender" required value={formData.gender} onChange={handleChange}>
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div className="fa">
              <label>Location</label>
              <input type="text" name="location" required placeholder="City, State"
                value={formData.location} onChange={handleChange} />
            </div>

            {/* Security */}
            <div className="f-divider" style={{ marginTop: 24 }}>
              <div className="f-divider-line" />
              <div className="f-divider-txt">Security</div>
              <div className="f-divider-line" />
            </div>

            <div className="fa">
              <label>Password</label>
              <div className="pw-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password" required placeholder="Create a strong password"
                  value={formData.password} onChange={handleChange}
                />
                <span className="eye-icon" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </span>
              </div>
            </div>

            <div className="fa">
              <label>Confirm Password</label>
              <div className="pw-wrap">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword" required placeholder="Repeat your password"
                  value={formData.confirmPassword} onChange={handleChange}
                />
                <span className="eye-icon" onClick={() => setShowConfirmPassword(!showConfirmPassword)}>
                  {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </span>
              </div>
            </div>

            <button type="submit" className="su-submit">
              Create My Account →
            </button>
          </form>

          <div className="su-login-link">
            Already have an account?{" "}
            <span onClick={() => window.location.href = "/login"}>Login here</span>
          </div>
        </div>

      </div>
    </>
  );
}