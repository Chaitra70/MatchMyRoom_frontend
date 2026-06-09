import { useState } from "react";
import { useNavigate } from "react-router-dom";

const css = {
  root: {
    fontFamily: "'Segoe UI', sans-serif",
    minHeight: "100vh",
    background: "#f0ede8",
    color: "#1a1a1a",
  },
  navbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 2rem",
    height: "64px",
    background: "#ffffff",
    borderBottom: "2px solid #e87722",
  },
  logoWrap: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
  },
  logoCircle: {
    width: "40px",
    height: "40px",
    borderRadius: "50%",
    border: "2.5px solid #e87722",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.2rem",
    background: "#fff8f0",
  },
  logoText: {
    fontSize: "1.3rem",
    fontWeight: "900",
    color: "#1a1a1a",
    letterSpacing: "-0.5px",
  },
  logoOrange: { color: "#e87722" },
  logoutBtn: {
    background: "transparent",
    border: "2px solid #e87722",
    borderRadius: "8px",
    color: "#e87722",
    padding: "7px 22px",
    fontWeight: "800",
    fontSize: "0.85rem",
    cursor: "pointer",
    transition: "all 0.2s",
  },
  page: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "2rem 1.5rem",
  },
  pageTitle: {
    fontSize: "1.6rem",
    fontWeight: "900",
    color: "#1a1a1a",
    borderBottom: "3px solid #e87722",
    display: "inline-block",
    paddingBottom: "4px",
    marginBottom: "0.3rem",
  },
  pageSub: {
    color: "#646464",
    fontSize: "0.85rem",
    marginBottom: "2rem",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "1.2rem",
    marginBottom: "1.4rem",
  },
  card: {
    background: "#ffffff",
    border: "1.5px solid #e8e0d5",
    borderRadius: "16px",
    padding: "2rem 1.5rem",
    cursor: "pointer",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "14px",
    height: "170px",
    transition: "box-shadow 0.2s, transform 0.2s, border-color 0.2s",
    textAlign: "center",
  },
  cardIconWrap: (bg) => ({
    width: "54px",
    height: "54px",
    borderRadius: "15px",
    background: bg,
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.6rem",
    border: "1px solid #f0e0cc",
    flexShrink: 0,
  }),
  cardTitle: {
    fontSize: "1rem",
    fontWeight: "800",
    color: "#1a1a1a",
  },
  cardBadge: {
    display: "inline-block",
    background: "#e87722",
    color: "#fff",
    borderRadius: "20px",
    padding: "2px 10px",
    fontSize: "0.7rem",
    fontWeight: "800",
    marginTop: "4px",
  },
  cardDesc: {
    fontSize: "0.75rem",
    color: "#454444",
  },
};

function Card({ icon, iconBg, title, desc, badge, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      style={{
        ...css.card,
        boxShadow: hov ? "0 8px 28px rgba(232,119,34,0.15)" : "none",
        transform: hov ? "translateY(-3px)" : "none",
        borderColor: hov ? "#e87722" : "#e8e0d5",
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
    >
      <div style={css.cardIconWrap(iconBg)}>{icon}</div>
      <div>
        <div style={css.cardTitle}>{title}</div>
        {badge && <div style={css.cardBadge}>{badge}</div>}
        {!badge && <div style={css.cardDesc}>{desc}</div>}
        {badge && <div style={{ ...css.cardDesc, marginTop: "4px" }}>{desc}</div>}
      </div>
    </div>
  );
}

export default function PgOwnerDashboard() {
  const [logoutHov, setLogoutHov] = useState(false);
  const navigate = useNavigate();

  const cards = [
    { icon: "➕", iconBg: "#fff3e8", title: "Add PG",        desc: "Post a new listing",         badge: null },
    { icon: "🏠", iconBg: "#fff8e0", title: "Manage PG",     desc: "Edit or remove listings",    badge: null },
    { icon: "📋", iconBg: "#fff3e8", title: "View Requests", desc: "Approve or reject requests", badge: null },
    { icon: "📊", iconBg: "#fff3e8", title: "View Status",   desc: "Check listing performance",  badge: null },
  ];

  const handleClick = (title) => {
    if (title === "Add PG") {
      navigate("/addpg");
    }
    else if(title === "Manage PG"){
      navigate("/manage");
    }
    else if(title === "View Requests"){
      navigate("/viewrequests");
    }
    else if(title === "View Status"){
      navigate("/viewstatus");
    }
  };

  const handleLogout = () => {
    // Show confirmation alert before logging out
    const confirmLogout = window.confirm("Are you sure you want to logout?");
    
    if (confirmLogout) {
      // Remove PG owner related keys from localStorage
      localStorage.removeItem("pgOwner");
      localStorage.removeItem("pgOwnerPhone");
      // Navigate to home page
      navigate("/");
    }
  };

  return (
    <div style={css.root}>
      <style>{`* { box-sizing: border-box; margin: 0; padding: 0; }`}</style>

      <nav style={css.navbar}>
        <div style={css.logoWrap}>
          <div style={css.logoCircle}>🏠</div>
          <span style={css.logoText}>
            Match<span style={css.logoOrange}>MyRoom</span>
          </span>
        </div>
        <button
          style={{
            ...css.logoutBtn,
            background: logoutHov ? "#e87722" : "transparent",
            color: logoutHov ? "#fff" : "#e87722",
          }}
          onMouseEnter={() => setLogoutHov(true)}
          onMouseLeave={() => setLogoutHov(false)}
          onClick={handleLogout}
        >
          Logout
        </button>
      </nav>

      <div style={css.page}>
        <div style={css.pageTitle}>PG Owner Dashboard</div>
        <div style={css.pageSub}>Manage your PG listings, bookings and requests</div>

        <div style={css.grid}>
          {cards.map((c) => (
            <Card
              key={c.title}
              icon={c.icon}
              iconBg={c.iconBg}
              title={c.title}
              desc={c.desc}
              badge={c.badge}
              onClick={() => handleClick(c.title)}
            />
          ))}
        </div>
      </div>
    </div>
  );
}