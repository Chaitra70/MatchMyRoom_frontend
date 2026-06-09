import { useState, useRef, createContext, useContext } from "react";
import { useNavigate } from "react-router-dom";

/* ─────────────────────────────────────────
   CSS (design upgrade, your logic untouched)
───────────────────────────────────────── */
const css = `
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Fraunces:opsz,wght@9..144,700;9..144,900&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --or1:     #f97316;
  --or2:     #ea6010;
  --or3:     #c2410c;
  --or-lt:   #fff7ed;
  --or-md:   #fed7aa;
  --or-glow: rgba(249,115,22,0.18);
  --bg:      #faf8f5;
  --surface: #ffffff;
  --ink:     #18110a;
  --ink2:    #4b3828;
  --muted:   #a8917a;
  --border:  #edddd0;
  --green:   #16a34a;
  --green-lt:#dcfce7;
  --red:     #dc2626;
  --blue:    #3b82f6;
  --blue-dk: #2563eb;
  --sh-xs: 0 1px 4px rgba(249,115,22,0.08);
  --sh-sm: 0 2px 12px rgba(249,115,22,0.10);
  --sh-md: 0 6px 28px rgba(249,115,22,0.14);
  --sh-lg: 0 16px 56px rgba(249,115,22,0.18);
  --r:    16px;
  --r-sm: 12px;
  --r-xs:  8px;
}

body {
  font-family: 'Plus Jakarta Sans', sans-serif;
  background: var(--bg);
  color: var(--ink);
  min-height: 100vh;
}

/* ── TOPBAR ── */
.apg-tb {
  background: var(--surface);
  border-bottom: 1.5px solid var(--border);
  padding: 0 36px;
  height: 68px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: sticky;
  top: 0;
  z-index: 30;
  box-shadow: var(--sh-sm);
}
.apg-tb-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  cursor: pointer;
}
.apg-logo {
  width: 42px; height: 42px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  border-radius: var(--r-xs);
  display: grid; place-items: center;
  font-size: 22px;
  box-shadow: 0 4px 14px var(--or-glow);
  flex-shrink: 0;
}
.apg-tb-name {
  font-family: 'Fraunces', serif;
  font-size: 22px; font-weight: 900;
  color: var(--ink); letter-spacing: -0.5px; line-height: 1;
}
.apg-tb-name em { font-style: normal; color: var(--or1); }
.apg-tb-sub {
  font-size: 11px; color: var(--muted); font-weight: 600;
  letter-spacing: 1px; text-transform: uppercase; margin-top: 2px;
}
.apg-back-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 18px;
  background: var(--or-lt); border: 1.5px solid var(--or-md);
  border-radius: var(--r-xs); color: var(--or2);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px; font-weight: 700; cursor: pointer;
  transition: all 0.18s;
}
.apg-back-btn:hover {
  background: var(--or-md); border-color: var(--or1);
  transform: translateX(-2px);
}

/* ── LAYOUT ── */
.apg-layout {
  display: grid;
  grid-template-columns: 240px 1fr;
  min-height: calc(100vh - 68px);
}

/* ── SIDEBAR ── */
.apg-sidebar {
  background: var(--surface);
  border-right: 1.5px solid var(--border);
  padding: 28px 14px 40px;
  display: flex;
  flex-direction: column;
  gap: 4px;
  position: sticky;
  top: 68px;
  height: calc(100vh - 68px);
  overflow-y: auto;
}
.apg-sidebar h4 {
  font-size: 10px; font-weight: 800;
  letter-spacing: 2px; text-transform: uppercase;
  color: var(--muted);
  padding: 0 14px 10px;
  border-bottom: 1.5px solid var(--border);
  margin-bottom: 8px;
}
.apg-nav-btn {
  display: flex; align-items: center; gap: 10px;
  padding: 11px 14px; border-radius: var(--r-sm);
  border: none; background: transparent;
  color: var(--muted);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px; font-weight: 600;
  cursor: pointer; transition: all 0.18s;
  width: 100%; text-align: left;
}
.apg-nav-btn:hover { background: var(--or-lt); color: var(--or2); }
.apg-nav-btn.active {
  background: linear-gradient(135deg, var(--or1), var(--or2));
  color: #fff; font-weight: 700;
  box-shadow: 0 4px 14px var(--or-glow);
}
.apg-nav-ic {
  width: 34px; height: 34px; border-radius: var(--r-xs);
  background: var(--bg); border: 1.5px solid var(--border);
  display: grid; place-items: center;
  font-size: 16px; flex-shrink: 0;
  transition: all 0.18s;
}
.apg-nav-btn:hover .apg-nav-ic { background: var(--or-md); border-color: var(--or1); }
.apg-nav-btn.active .apg-nav-ic { background: rgba(255,255,255,0.2); border-color: rgba(255,255,255,0.3); }

/* Progress bar */
.apg-prog-wrap  { margin: 20px 14px 0; }
.apg-prog-label { font-size: 11px; font-weight: 700; color: var(--muted); margin-bottom: 8px; text-transform: uppercase; letter-spacing: 1px; }
.apg-prog-bg    { height: 6px; background: var(--border); border-radius: 10px; overflow: hidden; }
.apg-prog-fill  { height: 100%; background: linear-gradient(to right, var(--or1), var(--or2)); border-radius: 10px; transition: width 0.4s ease; }
.apg-prog-pct   { font-size: 12px; font-weight: 700; color: var(--or1); margin-top: 5px; text-align: right; }

/* ── MAIN ── */
.apg-main { background: var(--bg); padding: 32px 40px 80px; }

/* Breadcrumb */
.apg-breadcrumb { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--muted); font-weight: 600; margin-bottom: 6px; }
.apg-crumb-link { cursor: pointer; transition: color 0.15s; }
.apg-crumb-link:hover { color: var(--or1); }
.apg-crumb-sep  { color: var(--border); font-size: 16px; }
.apg-crumb-cur  { color: var(--or1); }

.apg-title {
  font-family: 'Fraunces', serif;
  font-size: 30px; font-weight: 900;
  color: var(--ink); letter-spacing: -0.5px; margin-bottom: 4px;
}
.apg-sub { font-size: 14px; color: var(--muted); font-weight: 500; margin-bottom: 28px; }

/* ── STEPS ── */
.apg-steps {
  display: flex; gap: 0; margin-bottom: 28px;
  background: var(--surface); border: 1.5px solid var(--border);
  border-radius: var(--r); padding: 16px 24px; box-shadow: var(--sh-xs);
}
.apg-step {
  display: flex; align-items: center; gap: 10px;
  flex: 1; position: relative; font-weight: 700; font-size: 13px; color: var(--muted);
}
.apg-step:not(:last-child)::after {
  content: ''; position: absolute; right: 0; top: 50%;
  transform: translateY(-50%); width: 1px; height: 28px; background: var(--border);
}
.apg-step span {
  width: 30px; height: 30px; border-radius: 50%;
  display: grid; place-items: center;
  font-size: 12px; font-weight: 800; flex-shrink: 0;
  border: 2px solid var(--border); background: var(--bg); color: var(--muted);
  transition: all 0.25s;
}
.apg-step.done   span { background: var(--green); border-color: var(--green); color: #fff; }
.apg-step.active span { background: var(--or1); border-color: var(--or1); color: #fff; box-shadow: 0 4px 12px var(--or-glow); }
.apg-step.done   { color: var(--green); }
.apg-step.active { color: var(--or1); }

/* ── CARD ── */
.apg-card {
  background: var(--surface);
  border: 1.5px solid var(--border);
  border-radius: var(--r);
  overflow: hidden; box-shadow: var(--sh-xs);
  margin-bottom: 20px;
  transition: box-shadow 0.2s, border-color 0.2s;
}
.apg-card:hover { box-shadow: var(--sh-sm); border-color: var(--or-md); }
.apg-card-head {
  display: flex; align-items: center; gap: 14px;
  padding: 18px 24px;
  background: linear-gradient(to right, var(--or-lt), var(--surface));
  border-bottom: 1.5px solid var(--border);
}
.apg-card-head-icon {
  width: 40px; height: 40px; border-radius: var(--r-xs);
  background: var(--or-md); display: grid; place-items: center;
  font-size: 20px; flex-shrink: 0;
  border: 1.5px solid rgba(249,115,22,0.25);
}
.apg-card-head-title {
  font-family: 'Fraunces', serif; font-size: 18px; font-weight: 900; color: var(--ink);
}
.apg-card-body { padding: 26px 24px; }

/* ── FORM ELEMENTS ── */
.apg-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 18px; }
.apg-group { display: flex; flex-direction: column; gap: 8px; margin-bottom: 22px; }
.apg-group:last-child { margin-bottom: 0; }

.apg-label {
  display: flex; align-items: center; gap: 5px;
  font-size: 11px; font-weight: 800; color: var(--ink2);
  text-transform: uppercase; letter-spacing: 0.8px;
}
.apg-req { color: var(--or1); font-size: 15px; line-height: 1; }

.apg-input,
.apg-select,
.apg-textarea {
  padding: 12px 15px;
  background: var(--bg); border: 1.5px solid var(--border);
  border-radius: var(--r-xs); color: var(--ink);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 14px; font-weight: 500;
  outline: none; transition: all 0.18s; appearance: none; width: 100%;
}
.apg-input:focus, .apg-select:focus, .apg-textarea:focus {
  border-color: var(--or1); background: #fff;
  box-shadow: 0 0 0 3px var(--or-glow);
}
.apg-input::placeholder, .apg-textarea::placeholder { color: #c9b8a8; }
.apg-textarea { resize: vertical; min-height: 120px; line-height: 1.6; }

/* Rent with suffix */
.apg-inp-wrap { position: relative; }
.apg-inp-wrap .apg-input { padding-right: 54px; }
.apg-inp-suffix {
  position: absolute; right: 14px; top: 50%;
  transform: translateY(-50%);
  font-size: 13px; color: var(--muted); font-weight: 700; pointer-events: none;
}

/* Map row */
.apg-map-row { display: flex; gap: 10px; align-items: flex-end; }
.apg-map-row .apg-input { flex: 1; }
.apg-map-open-btn {
  padding: 12px 16px; flex-shrink: 0;
  background: linear-gradient(135deg, var(--blue), var(--blue-dk));
  color: #fff; border: none; border-radius: var(--r-xs);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px; font-weight: 700; cursor: pointer;
  display: flex; align-items: center; gap: 6px; white-space: nowrap;
  transition: all 0.18s; box-shadow: 0 4px 12px rgba(59,130,246,0.28);
}
.apg-map-open-btn:hover { background: linear-gradient(135deg, var(--blue-dk), #1d4ed8); transform: translateY(-1px); }

/* ── FACILITY TOGGLE PILLS ── */
.apg-tags { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 4px; }
.apg-tag {
  display: flex; align-items: center; gap: 8px;
  padding: 9px 16px;
  background: var(--bg); border: 1.5px solid var(--border);
  border-radius: 30px; cursor: pointer;
  font-size: 13px; font-weight: 600; color: var(--ink2);
  transition: all 0.18s; user-select: none;
}
.apg-tag:hover { border-color: var(--or1); background: var(--or-lt); color: var(--or2); }
.apg-tag.on {
  background: var(--or1); border-color: var(--or1); color: #fff;
  box-shadow: 0 4px 12px var(--or-glow);
}
.apg-tag-box {
  width: 18px; height: 18px; border-radius: 5px;
  background: rgba(255,255,255,0.25); border: 1.5px solid rgba(255,255,255,0.5);
  display: grid; place-items: center; font-size: 11px; flex-shrink: 0;
}
.apg-tag:not(.on) .apg-tag-box { background: var(--surface); border-color: var(--border); color: transparent; }

/* ── FOOD RADIO PILLS ── */
.apg-food { display: flex; gap: 12px; margin-top: 4px; flex-wrap: wrap; }
.apg-food button {
  display: flex; align-items: center; gap: 9px;
  padding: 10px 22px;
  background: var(--bg); border: 1.5px solid var(--border);
  border-radius: 30px; cursor: pointer;
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px; font-weight: 600; color: var(--ink2);
  transition: all 0.18s;
}
.apg-food button:hover { border-color: var(--or1); background: var(--or-lt); }
.apg-food button.active {
  background: var(--or1); border-color: var(--or1); color: #fff;
  box-shadow: 0 4px 12px var(--or-glow);
}
.apg-food-dot {
  width: 16px; height: 16px; border-radius: 50%;
  background: rgba(255,255,255,0.25); border: 2px solid rgba(255,255,255,0.5);
  display: grid; place-items: center; flex-shrink: 0;
}
.apg-food button:not(.active) .apg-food-dot { background: var(--surface); border-color: var(--border); }
.apg-food button.active .apg-food-dot::after { content:''; width:6px; height:6px; border-radius:50%; background:#fff; display:block; }

/* ── PHOTO UPLOAD ── */
.apg-photo-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: 14px; margin-top: 4px; }
.apg-photo-slot {
  aspect-ratio: 1; border-radius: var(--r-sm);
  border: 2px dashed var(--border);
  display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: 6px; cursor: pointer; background: var(--bg);
  transition: all 0.2s cubic-bezier(.34,1.56,.64,1);
  position: relative; overflow: hidden;
}
.apg-photo-slot:hover { border-color: var(--or1); background: var(--or-lt); transform: scale(1.03); box-shadow: var(--sh-sm); }
.apg-photo-slot.filled { border-style: solid; border-color: var(--or-md); }
.apg-photo-slot img { position:absolute; inset:0; width:100%; height:100%; object-fit:cover; }
.apg-photo-plus {
  width: 44px; height: 44px; border-radius: 50%;
  background: var(--or1); color: #fff;
  display: grid; place-items: center;
  font-size: 24px; font-weight: 300;
  box-shadow: 0 4px 14px var(--or-glow);
  transition: transform 0.2s cubic-bezier(.34,1.56,.64,1);
}
.apg-photo-slot:hover .apg-photo-plus { transform: rotate(90deg) scale(1.1); }
.apg-photo-slot-lbl { font-size: 11px; color: var(--muted); font-weight: 700; text-transform: uppercase; letter-spacing: 0.5px; }
.apg-photo-del {
  position: absolute; top: 7px; right: 7px;
  width: 26px; height: 26px; border-radius: 50%;
  background: rgba(0,0,0,0.55); color: #fff;
  display: grid; place-items: center;
  font-size: 14px; border: none; cursor: pointer;
  z-index: 2; transition: background 0.15s; line-height: 1;
}
.apg-photo-del:hover { background: var(--red); }

.apg-upload-row { display: flex; align-items: center; gap: 14px; margin-top: 16px; }
.apg-upload-btn {
  display: flex; align-items: center; gap: 8px;
  padding: 11px 22px;
  background: linear-gradient(135deg, var(--or1), var(--or2));
  color: #fff; border: none; border-radius: var(--r-xs);
  font-family: 'Plus Jakarta Sans', sans-serif;
  font-size: 13px; font-weight: 700; cursor: pointer;
  transition: all 0.18s; box-shadow: 0 4px 12px var(--or-glow);
}
.apg-upload-btn:hover { background: linear-gradient(135deg, var(--or2), var(--or3)); transform: translateY(-1px); box-shadow: var(--sh-md); }
.apg-upload-hint { font-size: 12px; color: var(--muted); font-weight: 500; }
.apg-photo-count { padding: 4px 13px; border-radius: 20px; font-size: 12px; font-weight: 700; background: var(--or-md); color: var(--or3); margin-left: auto; }

/* ── PUBLISH BAR ── */
.apg-publish {
  background: var(--surface); border: 1.5px solid var(--border);
  border-radius: var(--r); padding: 24px 28px;
  display: flex; align-items: center; justify-content: space-between;
  flex-wrap: wrap; gap: 16px; box-shadow: var(--sh-sm);
  position: relative; overflow: hidden;
}
.apg-publish::before {
  content: ''; position: absolute; left: 0; top: 0; bottom: 0; width: 4px;
  background: linear-gradient(to bottom, var(--or1), var(--or3));
}
.apg-publish h3 {
  font-family: 'Fraunces', serif; font-size: 19px; font-weight: 900; margin-bottom: 4px;
}
.apg-publish p { font-size: 13px; color: var(--muted); font-weight: 500; }
.apg-publish p strong { color: var(--ink); font-weight: 700; }
.apg-publish-btns { display: flex; gap: 12px; }

.apg-btn-cancel {
  padding: 14px 22px; background: transparent; color: var(--muted);
  border: 1.5px solid var(--border); border-radius: var(--r-xs);
  font-family: 'Plus Jakarta Sans', sans-serif; font-size: 14px; font-weight: 600;
  cursor: pointer; transition: all 0.18s;
}
.apg-btn-cancel:hover { border-color: var(--or1); color: var(--or1); }

.apg-btn-pub {
  display: flex; align-items: center; gap: 10px;
  padding: 14px 34px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  color: #fff; border: none; border-radius: var(--r-xs);
  font-family: 'Fraunces', serif; font-size: 16px; font-weight: 900;
  cursor: pointer; letter-spacing: -0.3px;
  transition: all 0.22s cubic-bezier(.34,1.56,.64,1);
  box-shadow: 0 6px 24px var(--or-glow);
}
.apg-btn-pub:hover { transform: translateY(-3px) scale(1.03); box-shadow: var(--sh-lg); }

/* Loading Overlay */
.apg-loading-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
}
.apg-loading-card {
  background: white;
  padding: 30px;
  border-radius: 16px;
  text-align: center;
  min-width: 300px;
  box-shadow: var(--sh-lg);
}
.apg-loading-title {
  margin-bottom: 20px;
  font-size: 18px;
  font-weight: bold;
  color: var(--ink);
}
.apg-progress-bar {
  width: 100%;
  height: 10px;
  background: var(--border);
  border-radius: 10px;
  overflow: hidden;
  margin-bottom: 10px;
}
.apg-progress-fill {
  height: 100%;
  background: linear-gradient(135deg, var(--or1), var(--or2));
  transition: width 0.3s ease;
}
.apg-progress-text {
  color: var(--or1);
  font-weight: bold;
}

/* Success Overlay */
.apg-success-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0,0,0,0.5);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 9999;
  animation: fadeIn 0.3s ease;
}
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}
.apg-success-card {
  background: white;
  padding: 40px;
  border-radius: 24px;
  text-align: center;
  max-width: 400px;
  box-shadow: var(--sh-lg);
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
.apg-success-icon {
  width: 80px;
  height: 80px;
  background: var(--green-lt);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  margin: 0 auto 20px;
  font-size: 40px;
  color: var(--green);
}
.apg-success-title {
  font-family: 'Fraunces', serif;
  font-size: 24px;
  font-weight: 900;
  color: var(--ink);
  margin-bottom: 10px;
}
.apg-success-message {
  font-size: 16px;
  color: var(--muted);
  margin-bottom: 20px;
  line-height: 1.6;
}
.apg-success-note {
  background: var(--or-lt);
  border: 1px solid var(--or-md);
  border-radius: var(--r-sm);
  padding: 12px;
  margin-bottom: 25px;
  font-size: 14px;
  color: var(--or2);
}
.apg-success-btn {
  padding: 14px 34px;
  background: linear-gradient(135deg, var(--or1), var(--or3));
  color: #fff;
  border: none;
  border-radius: var(--r-xs);
  font-family: 'Fraunces', serif;
  font-size: 16px;
  font-weight: 900;
  cursor: pointer;
  width: 100%;
  transition: all 0.22s;
}
.apg-success-btn:hover {
  transform: translateY(-2px);
  box-shadow: var(--sh-md);
}
`;

/* ─────────────────────────────────────────
   DATA
───────────────────────────────────────── */
const FACILITIES = ["WiFi", "AC", "Filter Water", "Attached Bath", "Parking", "Laundry", "CCTV", "Power Backup"];
const FOOD_OPTS  = [
  { label: "🥦 Veg",        value: "Veg"         },
  { label: "🍗 Non-Veg",    value: "Non-Veg"     },
  { label: "🍽️ Both",       value: "Both"        },
  { label: "🍳 Self Kitchen", value: "Self Kitchen" }
];
const PG_TYPES = ["Boys", "Girls"];

/* ─────────────────────────────────────────
   CONTEXT
───────────────────────────────────────── */
const ApgCtx = createContext(null);
const useApg  = () => useContext(ApgCtx);

/* ─────────────────────────────────────────
   TOPBAR
───────────────────────────────────────── */
function ApgTopbar() {
  const { navigate } = useApg();
  return (
    <header className="apg-tb">
      <div className="apg-tb-brand" onClick={() => navigate("/pgownerdashboard")}>
        <div className="apg-logo">🏠</div>
        <div>
          <div className="apg-tb-name">Match<em>MyRoom</em></div>
          <div className="apg-tb-sub">Add PG Page</div>
        </div>
      </div>
      <button className="apg-back-btn" onClick={() => navigate("/pgownerdashboard")}>
        ← Back to Dashboard
      </button>
    </header>
  );
}

/* ─────────────────────────────────────────
   SIDEBAR
───────────────────────────────────────── */
function ApgSidebar({ completePct }) {
  const { navigate } = useApg();
  return (
    <aside className="apg-sidebar">
      <h4>Navigation</h4>

      <button className="apg-nav-btn" onClick={() => navigate("/pgownerdashboard")}>
        <div className="apg-nav-ic">🏠</div>
        Home
      </button>

      <button className="apg-nav-btn active" >
        <div className="apg-nav-ic">➕</div>
        Add PG
      </button>

      <button className="apg-nav-btn" onClick={() => navigate("/manage")}>
        <div className="apg-nav-ic">🏠</div>
        Manage PG
      </button>

      <button className="apg-nav-btn" onClick={() => navigate("/viewrequests")}>
        <div className="apg-nav-ic">📋</div>
        View Requests
      </button>
      
      <button className="apg-nav-btn" onClick={() => navigate("/viewstatus")}>
        <div className="apg-nav-ic">📊</div>
        View Status
      </button>

      {/* Progress bar */}
      <div className="apg-prog-wrap">
        <div className="apg-prog-label">Form Progress</div>
        <div className="apg-prog-bg">
          <div className="apg-prog-fill" style={{ width: `${completePct}%` }} />
        </div>
        <div className="apg-prog-pct">{completePct}% complete</div>
      </div>
    </aside>
  );
}

/* ─────────────────────────────────────────
   SUCCESS MODAL COMPONENT
───────────────────────────────────────── */
function SuccessModal({ pgName, onClose }) {
  const { navigate } = useApg();
  
  return (
    <div className="apg-success-overlay">
      <div className="apg-success-card">
        <div className="apg-success-icon">✅</div>
        <h2 className="apg-success-title">Submitted for Verification!</h2>
        <p className="apg-success-message">
          Your PG "<strong>{pgName}</strong>" has been successfully submitted and is now pending admin approval.
        </p>
        <div className="apg-success-note">
          ⏳ You'll be notified once your listing is approved. This usually takes 24-48 hours.
        </div>
        <button className="apg-success-btn" onClick={onClose}>
          Go to Dashboard
        </button>
      </div>
    </div>
  );
}

/* ─────────────────────────────────────────
   PAGE COMPONENT
───────────────────────────────────────── */
export default function AddPgPage() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submittedPgName, setSubmittedPgName] = useState("");

  // Form state
  const [form, setForm] = useState({
    name: "",
    city: "",
    area: "",
    rent: "",
    map: "",
    rules: "",
    contact: "",
    description: "",
    pgType: "Boys",
    facilities: [],
    food: "Veg",
  });

  // Photo state
  const [photos, setPhotos] = useState([]);
  const [photoFiles, setPhotoFiles] = useState([]);
  const fileRef = useRef();

  // Helper to update form fields
  const setF = (k, v) => {
    setForm((p) => ({ ...p, [k]: v }));
  };

  // Toggle facility
  const toggleFacility = (fac) => {
    setF("facilities",
      form.facilities.includes(fac)
        ? form.facilities.filter(x => x !== fac)
        : [...form.facilities, fac]
    );
  };

  // Handle photo upload
  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    
    // Limit to 8 photos
    const remainingSlots = 8 - photos.length;
    const filesToAdd = files.slice(0, remainingSlots);
    
    filesToAdd.forEach(file => {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setPhotos(p => [...p, ev.target.result]);
      };
      reader.readAsDataURL(file);
    });
    
    // Store actual File objects for API
    setPhotoFiles(prev => [...prev, ...filesToAdd]);
    
    e.target.value = "";
  };

  // Remove photo
  const removePhoto = (index) => {
    setPhotos(p => p.filter((_, i) => i !== index));
    setPhotoFiles(p => p.filter((_, i) => i !== index));
  };

  // Progress calculation
  const fields = [form.name, form.city, form.rent, form.contact, form.description];
  const completePct = Math.round(
    ((fields.filter(Boolean).length + (photos.length > 0 ? 1 : 0)) / (fields.length + 1)) * 100
  );

  // Step states
  const s1 = !!(form.name && form.city && form.rent && form.contact);
  const s2 = photos.length > 0;
  const s3 = !!form.description;

  // Handle publish
  const handlePublish = async () => {
    // Validation
    if (!form.name) return alert("⚠️ Please enter PG Name");
    if (!form.city) return alert("⚠️ Please enter City");
    if (!form.rent) return alert("⚠️ Please enter Rent");
    if (!form.contact) return alert("⚠️ Please enter Contact");
    
    if (photos.length === 0) {
      return alert("⚠️ Please upload at least one photo");
    }

    // Get phone number from localStorage
    const pgOwnerPhone = localStorage.getItem('pgOwnerPhone');
    
    if (!pgOwnerPhone) {
      return alert("⚠️ Please log in again. Phone number not found.");
    }

    try {
      setLoading(true);
      setUploadProgress(10);

      // Create FormData object
      const formData = new FormData();

      // Append all form fields
      formData.append('name', form.name.trim());
      formData.append('city', form.city.trim());
      formData.append('area', form.area?.trim() || '');
      formData.append('rent', form.rent);
      formData.append('map', form.map?.trim() || '');
      formData.append('rules', form.rules?.trim() || '');
      formData.append('contact', form.contact.trim());
      formData.append('description', form.description?.trim() || '');
      formData.append('pgType', form.pgType);
      formData.append('food', form.food);
      formData.append('facilities', JSON.stringify(form.facilities));
      
      // Add phone number from localStorage
      formData.append('phoneNumber', pgOwnerPhone);
      
      // Add additional metadata
      formData.append('source', 'web');
      formData.append('submittedAt', new Date().toISOString());

      setUploadProgress(30);

      // Append photos (File objects)
      if (photoFiles.length > 0) {
        for (let i = 0; i < photoFiles.length; i++) {
          formData.append('photos', photoFiles[i]);
        }
      }

      setUploadProgress(50);

      // Make API call
      const response = await fetch('http://localhost:2006/add-pg', {
        method: 'POST',
        body: formData,
      });

      setUploadProgress(80);

      const responseText = await response.text();
      console.log('Raw response:', responseText);

      let result;
      try {
        result = JSON.parse(responseText);
      } catch (e) {
        console.error('Failed to parse JSON response:', responseText);
        throw new Error(`Server returned invalid JSON: ${responseText.substring(0, 100)}`);
      }

      setUploadProgress(100);

      if (result.success) {
        // Store the PG name for success message
        setSubmittedPgName(form.name);
        
        // Clear form
        setForm({
          name: "",
          city: "",
          area: "",
          rent: "",
          map: "",
          rules: "",
          contact: "",
          description: "",
          pgType: "Mixed",
          facilities: [],
          food: "Veg",
        });
        setPhotos([]);
        setPhotoFiles([]);
        
        // Show success modal
        setLoading(false);
        setShowSuccess(true);
      } else {
        throw new Error(result.error || result.message || 'Failed to publish');
      }
    } catch (error) {
      console.error('Publish error details:', {
        message: error.message,
        stack: error.stack
      });
      alert(`❌ Failed to publish: ${error.message}`);
      setLoading(false);
    }
  };

  // Handle closing success modal and navigation
  const handleSuccessClose = () => {
    setShowSuccess(false);
    navigate("/pgownerdashboard");
  };

  return (
    <ApgCtx.Provider value={{ navigate }}>
      <style>{css}</style>

      {/* Hidden file input */}
      <input 
        ref={fileRef} 
        type="file" 
        accept="image/*" 
        multiple
        style={{ display: "none" }} 
        onChange={handlePhotoUpload} 
      />

      {/* Loading Overlay */}
      {loading && (
        <div className="apg-loading-overlay">
          <div className="apg-loading-card">
            <div className="apg-loading-title">
              Submitting for Verification...
            </div>
            <div className="apg-progress-bar">
              <div 
                className="apg-progress-fill" 
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <div className="apg-progress-text">
              {uploadProgress}%
            </div>
          </div>
        </div>
      )}

      {/* Success Modal */}
      {showSuccess && (
        <SuccessModal 
          pgName={submittedPgName} 
          onClose={handleSuccessClose}
        />
      )}

      {/* Topbar */}
      <ApgTopbar />

      <div className="apg-layout">
        {/* Sidebar */}
        <ApgSidebar completePct={completePct} />

        {/* Main Content */}
        <main className="apg-main">
          {/* Breadcrumb */}
          <div className="apg-breadcrumb">
            <span className="apg-crumb-link" onClick={() => navigate("/pgownerdashboard")}>
              Dashboard
            </span>
            <span className="apg-crumb-sep">›</span>
            <span className="apg-crumb-cur">Add PG</span>
          </div>

          <h1 className="apg-title">Add PG</h1>
          <p className="apg-sub">Fill in all details to submit your PG listing for admin verification</p>

          {/* Step Tracker */}
          <div className="apg-steps">
            <div className={`apg-step ${s1 ? "done" : "active"}`}>
              <span>{s1 ? "✓" : "1"}</span> PG Details
            </div>
            <div className={`apg-step ${s2 ? "done" : s1 ? "active" : ""}`}>
              <span>{s2 ? "✓" : "2"}</span> Photos
            </div>
            <div className={`apg-step ${s3 ? "done" : s2 ? "active" : ""}`}>
              <span>{s3 ? "✓" : "3"}</span> Content
            </div>
            <div className={`apg-step ${s1 && s2 && s3 ? "active" : ""}`}>
              <span>4</span> Submit
            </div>
          </div>

          {/* PG Details Card */}
          <div className="apg-card">
            <div className="apg-card-head">
              <div className="apg-card-head-icon">📋</div>
              <div className="apg-card-head-title">PG Details</div>
            </div>
            <div className="apg-card-body">
              {/* PG Name */}
              <div className="apg-group">
                <label className="apg-label">
                  PG Name <span className="apg-req">*</span>
                </label>
                <input 
                  className="apg-input" 
                  placeholder="e.g. Sunrise Boys PG"
                  value={form.name}
                  onChange={(e) => setF("name", e.target.value)} 
                  disabled={loading}
                />
              </div>

              {/* City + Area */}
              <div className="apg-grid" style={{ marginBottom: 22 }}>
                <div className="apg-group" style={{ marginBottom: 0 }}>
                  <label className="apg-label">City <span className="apg-req">*</span></label>
                  <input 
                    className="apg-input" 
                    placeholder="e.g. Bangalore"
                    value={form.city}
                    onChange={(e) => setF("city", e.target.value)} 
                    disabled={loading}
                  />
                </div>
                <div className="apg-group" style={{ marginBottom: 0 }}>
                  <label className="apg-label">Area</label>
                  <input 
                    className="apg-input" 
                    placeholder="e.g. Koramangala"
                    value={form.area}
                    onChange={(e) => setF("area", e.target.value)} 
                    disabled={loading}
                  />
                </div>
              </div>

              {/* Rent + PG Type */}
              <div className="apg-grid" style={{ marginBottom: 22 }}>
                <div className="apg-group" style={{ marginBottom: 0 }}>
                  <label className="apg-label">Rent <span className="apg-req">*</span></label>
                  <div className="apg-inp-wrap">
                    <input 
                      className="apg-input" 
                      placeholder="e.g. 7000" 
                      type="number"
                      value={form.rent}
                      onChange={(e) => setF("rent", e.target.value)} 
                      disabled={loading}
                    />
                    <span className="apg-inp-suffix">₹/mo</span>
                  </div>
                </div>
                <div className="apg-group" style={{ marginBottom: 0 }}>
                  <label className="apg-label">PG Type</label>
                  <select 
                    className="apg-select"
                    value={form.pgType}
                    onChange={(e) => setF("pgType", e.target.value)}
                    disabled={loading}
                  >
                    {PG_TYPES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Map Link */}
              <div className="apg-group">
                <label className="apg-label">Map Link</label>
                <div className="apg-map-row">
                  <input 
                    className="apg-input" 
                    placeholder="Paste Google Maps URL"
                    value={form.map}
                    onChange={(e) => setF("map", e.target.value)} 
                    disabled={loading}
                  />
                  <button 
                    className="apg-map-open-btn"
                    onClick={() => form.map ? window.open(form.map, "_blank") : alert("Paste a Google Maps URL first")}
                    disabled={loading}
                  >
                    🗺️ Open Map
                  </button>
                </div>
              </div>

              {/* Facilities */}
              <div className="apg-group">
                <label className="apg-label">Facilities</label>
                <div className="apg-tags">
                  {FACILITIES.map(f => {
                    const on = form.facilities.includes(f);
                    return (
                      <div 
                        key={f}
                        className={`apg-tag ${on ? "on" : ""}`}
                        onClick={() => !loading && toggleFacility(f)}
                      >
                        <div className="apg-tag-box">{on ? "✓" : ""}</div>
                        {f}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Food */}
              <div className="apg-group">
                <label className="apg-label">Food</label>
                <div className="apg-food">
                  {FOOD_OPTS.map(opt => (
                    <button 
                      key={opt.value}
                      className={form.food === opt.value ? "active" : ""}
                      onClick={() => !loading && setF("food", opt.value)}
                      disabled={loading}
                    >
                      <div className="apg-food-dot" />
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Rules */}
              <div className="apg-group">
                <label className="apg-label">Rules</label>
                <textarea 
                  className="apg-textarea"
                  placeholder="Enter any specific rules (e.g. No smoking, Entry before 10 PM...)"
                  value={form.rules}
                  onChange={(e) => setF("rules", e.target.value)}
                  disabled={loading}
                />
              </div>

              {/* Contact */}
              <div className="apg-group" style={{ maxWidth: 320 }}>
                <label className="apg-label">
                  Contact <span className="apg-req">*</span>
                </label>
                <input 
                  className="apg-input" 
                  placeholder="+91 98765 43210" 
                  type="tel"
                  value={form.contact}
                  onChange={(e) => setF("contact", e.target.value)} 
                  disabled={loading}
                />
              </div>
            </div>
          </div>

          {/* Upload Photos Card */}
          <div className="apg-card">
            <div className="apg-card-head">
              <div className="apg-card-head-icon">📷</div>
              <div className="apg-card-head-title">Upload Photos</div>
              <span className="apg-photo-count">{photos.length}/8 photos</span>
            </div>
            <div className="apg-card-body">
              <div className="apg-photo-grid">
                {/* Preview slots */}
                {photos.map((src, i) => (
                  <div className="apg-photo-slot filled" key={i}>
                    <img src={src} alt={`pg-${i + 1}`} />
                    <button 
                      className="apg-photo-del"
                      onClick={() => !loading && removePhoto(i)}
                      disabled={loading}
                    >
                      ×
                    </button>
                  </div>
                ))}
                {/* Add slot */}
                {photos.length < 8 && (
                  <div 
                    className="apg-photo-slot" 
                    onClick={() => !loading && fileRef.current.click()}
                  >
                    <div className="apg-photo-plus">+</div>
                    <div className="apg-photo-slot-lbl">Add Photo</div>
                  </div>
                )}
              </div>
              <div className="apg-upload-row">
                <button 
                  className="apg-upload-btn" 
                  onClick={() => fileRef.current.click()}
                  disabled={loading}
                >
                  📤 Upload Images
                </button>
                <span className="apg-upload-hint">JPG, PNG, WEBP · Max 8 photos</span>
              </div>
            </div>
          </div>

          {/* Content Card */}
          <div className="apg-card">
            <div className="apg-card-head">
              <div className="apg-card-head-icon">✍️</div>
              <div className="apg-card-head-title">Content</div>
            </div>
            <div className="apg-card-body">
              <textarea 
                className="apg-textarea" 
                style={{ minHeight: 140 }}
                placeholder="Write a detailed description about your PG..."
                value={form.description}
                onChange={(e) => setF("description", e.target.value)}
                disabled={loading}
              />
            </div>
          </div>

          {/* Publish Bar */}
          <div className="apg-publish">
            <div>
              <h3>Ready to submit for verification?</h3>
              <p>Your PG will be sent to admin for <strong>approval</strong>. You'll be notified once verified.</p>
            </div>
            <div className="apg-publish-btns">
              <button 
                className="apg-btn-cancel"
                onClick={() => navigate("/pgownerdashboard")}
                disabled={loading}
              >
                Cancel
              </button>
              <button 
                className="apg-btn-pub"
                onClick={handlePublish}
                disabled={loading}
              >
                {loading ? '⏳ Submitting...' : '✓ Submit for Verification'}
              </button>
            </div>
          </div>
        </main>
      </div>
    </ApgCtx.Provider>
  );
}