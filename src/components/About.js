import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Footer from "./Footer";

export default function AboutPage() {
  const [loginHov, setLoginHov] = useState(false);
  const navigate = useNavigate();

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo({
      top: 0,
      left: 0,
      behavior: "instant" // Use "smooth" for smooth scrolling, or "instant" for immediate
    });
  }, []);

  const features = [
    { icon: "🏠", title: "PG Listings", desc: "Browse verified PG accommodations with detailed info on amenities, pricing, and availability." },
    { icon: "🤝", title: "Roommate Matching", desc: "Find compatible roommates based on lifestyle, budget, and preferences — no more awkward mismatches." },
    { icon: "📋", title: "Easy Booking", desc: "Request and confirm bookings directly through the platform — fast, simple, and hassle-free." },
    { icon: "🔍", title: "Smart Search", desc: "Filter by location, budget, gender preference, and more to find exactly what you need." },
    { icon: "🔔", title: "Real-time Updates", desc: "Get instant notifications on booking requests, approvals, and new listings near you." },
    { icon: "🛡️", title: "Verified Listings", desc: "All PGs and rooms are reviewed to ensure accuracy and safety for every user." },
  ];

  return (
    <div style={styles.root}>
      {/* Navbar */}
      <nav style={styles.navbar}>
        <div style={styles.logoWrap}>
          <div style={styles.logoCircle}>🏠</div>
          <span style={styles.logoText}>
            Match<span style={styles.logoOrange}>MyRoom</span>
          </span>
        </div>
        {/* <button
          style={{
            ...styles.loginBtn,
            background: loginHov ? "#e87722" : "transparent",
            color: loginHov ? "#fff" : "#e87722",
          }}
          onMouseEnter={() => setLoginHov(true)}
          onMouseLeave={() => setLoginHov(false)}
          onClick={() => navigate("/adminlogin")}
        >
          Login
        </button> */}
      </nav>

      {/* Hero Section */}
      <div style={styles.hero}>
        <div style={styles.heroBadge}>About Us</div>
        <h1 style={styles.heroTitle}>
          Find Your Perfect <span style={styles.orange}>Room</span> &<br />
          Ideal <span style={styles.orange}>Roommate</span>
        </h1>
        <p style={styles.heroSub}>
          MatchMyRoom brings together PG seekers, room hunters, and people looking for compatible
          roommates — all in one seamless platform.
        </p>
      </div>

      {/* Our Story */}
      <div style={styles.section}>
        <div style={styles.storyCard}>
          <div style={styles.storyLeft}>
            <div style={styles.sectionLabel}>Our Story</div>
            <h2 style={styles.sectionTitle}>Why We Built MatchMyRoom</h2>
            <p style={styles.storyText}>
              Finding a PG or a good roommate in a new city is one of the most stressful experiences
              for students and young professionals. We've been there — endless calls, fake listings,
              and incompatible roommates.
            </p>
            <p style={styles.storyText}>
              MatchMyRoom was born out of that frustration. We built a platform where PG owners can
              list verified rooms, tenants can search smartly, and people can find roommates who
              actually match their vibe — not just their budget.
            </p>
            <div style={styles.statRow}>
              <div style={styles.stat}>
                <div style={styles.statNum}>500+</div>
                <div style={styles.statLabel}>PG Listings</div>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.stat}>
                <div style={styles.statNum}>1.2K+</div>
                <div style={styles.statLabel}>Happy Tenants</div>
              </div>
              <div style={styles.statDivider} />
              <div style={styles.stat}>
                <div style={styles.statNum}>300+</div>
                <div style={styles.statLabel}>Matches Made</div>
              </div>
            </div>
          </div>
          <div style={styles.storyRight}>
            <div style={styles.storyIllustration}>
              <div style={styles.illustrationCircle}>🏡</div>
              <div style={styles.illustrationTag1}>PG Ready ✓</div>
              <div style={styles.illustrationTag2}>Roommate Found ✓</div>
              <div style={styles.illustrationTag3}>Budget Match ✓</div>
            </div>
          </div>
        </div>
      </div>

      {/* Mission */}
      <div style={styles.missionBanner}>
        <div style={styles.missionInner}>
          <span style={styles.missionIcon}>🎯</span>
          <div>
            <div style={styles.missionTitle}>Our Mission</div>
            <div style={styles.missionText}>
              To make finding a PG, room, or roommate as simple, safe, and stress-free as possible
              for everyone — whether you're a student, a working professional, or a PG owner.
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div style={styles.section}>
        <div style={styles.sectionLabel}>What We Offer</div>
        <h2 style={styles.sectionTitle}>Everything You Need, In One Place</h2>
        <div style={styles.featuresGrid}>
          {features.map((f) => (
            <FeatureCard key={f.title} icon={f.icon} title={f.title} desc={f.desc} />
          ))}
        </div>
      </div>

      {/* Footer strip */}
      {/* <div style={styles.footer}>
        <span style={styles.logoText}>
          Match<span style={styles.logoOrange}>MyRoom</span>
        </span>
        <span style={styles.footerText}>© 2025 MatchMyRoom. All rights reserved.</span>
      </div> */}
      <Footer/>
    </div>
  );
}

function FeatureCard({ icon, title, desc }) {
  const [hov, setHov] = useState(false);
  return (
    <div
      style={{
        ...styles.featureCard,
        boxShadow: hov ? "0 8px 28px rgba(232,119,34,0.13)" : "0 2px 8px rgba(0,0,0,0.04)",
        transform: hov ? "translateY(-4px)" : "none",
        borderColor: hov ? "#e87722" : "#e8e0d5",
      }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
    >
      <div style={styles.featureIcon}>{icon}</div>
      <div style={styles.featureTitle}>{title}</div>
      <div style={styles.featureDesc}>{desc}</div>
    </div>
  );
}

const styles = {
  root: {
    fontFamily: "'Segoe UI', sans-serif",
    minHeight: "100vh",
    background: "#f0ede8",
    color: "#1a1a1a",
    boxSizing: "border-box",
  },

  /* Navbar */
  navbar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    padding: "0 2rem",
    height: "64px",
    background: "#ffffff",
    borderBottom: "2px solid #e87722",
  },
  logoWrap: { display: "flex", alignItems: "center", gap: "10px" },
  logoCircle: {
    width: "40px", height: "40px", borderRadius: "50%",
    border: "2.5px solid #e87722", display: "flex",
    alignItems: "center", justifyContent: "center",
    fontSize: "1.2rem", background: "#fff8f0",
  },
  logoText: { fontSize: "1.3rem", fontWeight: "900", color: "#1a1a1a", letterSpacing: "-0.5px" },
  logoOrange: { color: "#e87722" },
  loginBtn: {
    background: "transparent", border: "2px solid #e87722",
    borderRadius: "8px", color: "#e87722", padding: "7px 22px",
    fontWeight: "800", fontSize: "0.85rem", cursor: "pointer", transition: "all 0.2s",
  },

  /* Hero */
  hero: {
    textAlign: "center",
    padding: "4rem 1.5rem 3rem",
    maxWidth: "700px",
    margin: "0 auto",
  },
  heroBadge: {
    display: "inline-block",
    background: "#fff3e8",
    color: "#e87722",
    border: "1.5px solid #f0c898",
    borderRadius: "20px",
    padding: "4px 18px",
    fontSize: "0.8rem",
    fontWeight: "800",
    marginBottom: "1rem",
    letterSpacing: "0.5px",
  },
  heroTitle: {
    fontSize: "2.4rem",
    fontWeight: "900",
    lineHeight: "1.2",
    marginBottom: "1rem",
    color: "#1a1a1a",
  },
  orange: { color: "#e87722" },
  heroSub: {
    fontSize: "1rem",
    color: "#555",
    lineHeight: "1.7",
    maxWidth: "520px",
    margin: "0 auto",
  },

  /* Section */
  section: {
    maxWidth: "1000px",
    margin: "0 auto",
    padding: "1rem 1.5rem 3rem",
  },
  sectionLabel: {
    color: "#e87722",
    fontWeight: "800",
    fontSize: "0.8rem",
    letterSpacing: "1px",
    textTransform: "uppercase",
    marginBottom: "6px",
  },
  sectionTitle: {
    fontSize: "1.6rem",
    fontWeight: "900",
    color: "#1a1a1a",
    marginBottom: "2rem",
    borderBottom: "3px solid #e87722",
    display: "inline-block",
    paddingBottom: "4px",
  },

  /* Story */
  storyCard: {
    background: "#fff",
    border: "1.5px solid #e8e0d5",
    borderRadius: "20px",
    padding: "2.5rem",
    display: "flex",
    gap: "2.5rem",
    alignItems: "center",
    flexWrap: "wrap",
  },
  storyLeft: { flex: "1", minWidth: "260px" },
  storyText: { fontSize: "0.92rem", color: "#444", lineHeight: "1.75", marginBottom: "1rem" },
  statRow: { display: "flex", alignItems: "center", gap: "1.2rem", marginTop: "1.5rem" },
  stat: { textAlign: "center" },
  statNum: { fontSize: "1.5rem", fontWeight: "900", color: "#e87722" },
  statLabel: { fontSize: "0.72rem", color: "#777", fontWeight: "600", marginTop: "2px" },
  statDivider: { width: "1px", height: "36px", background: "#e8e0d5" },

  storyRight: { flex: "1", minWidth: "220px", display: "flex", justifyContent: "center" },
  storyIllustration: {
    position: "relative",
    width: "200px",
    height: "200px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
  },
  illustrationCircle: {
    width: "120px", height: "120px", borderRadius: "50%",
    background: "linear-gradient(135deg, #fff3e8, #fde0c0)",
    border: "3px solid #e87722",
    display: "flex", alignItems: "center", justifyContent: "center",
    fontSize: "3rem",
  },
  illustrationTag1: {
    position: "absolute", top: "10px", right: "0",
    background: "#fff", border: "1.5px solid #e87722",
    borderRadius: "20px", padding: "4px 12px",
    fontSize: "0.72rem", fontWeight: "700", color: "#e87722",
    boxShadow: "0 2px 8px rgba(232,119,34,0.15)",
  },
  illustrationTag2: {
    position: "absolute", bottom: "30px", right: "-10px",
    background: "#fff", border: "1.5px solid #4caf50",
    borderRadius: "20px", padding: "4px 12px",
    fontSize: "0.72rem", fontWeight: "700", color: "#4caf50",
    boxShadow: "0 2px 8px rgba(76,175,80,0.15)",
  },
  illustrationTag3: {
    position: "absolute", bottom: "0", left: "0",
    background: "#fff", border: "1.5px solid #2196f3",
    borderRadius: "20px", padding: "4px 12px",
    fontSize: "0.72rem", fontWeight: "700", color: "#2196f3",
    boxShadow: "0 2px 8px rgba(33,150,243,0.15)",
  },

  /* Mission Banner */
  missionBanner: {
    background: "linear-gradient(135deg, #e87722 0%, #d4611a 100%)",
    padding: "2rem 1.5rem",
    margin: "0 0 1rem",
  },
  missionInner: {
    maxWidth: "1000px",
    margin: "0 auto",
    display: "flex",
    alignItems: "center",
    gap: "1.2rem",
  },
  missionIcon: { fontSize: "2rem", flexShrink: 0 },
  missionTitle: { color: "#fff", fontWeight: "900", fontSize: "1rem", marginBottom: "4px" },
  missionText: { color: "rgba(255,255,255,0.88)", fontSize: "0.9rem", lineHeight: "1.6" },

  /* Features */
  featuresGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(3, 1fr)",
    gap: "1.2rem",
  },
  featureCard: {
    background: "#fff",
    border: "1.5px solid #e8e0d5",
    borderRadius: "16px",
    padding: "1.8rem 1.4rem",
    transition: "all 0.2s",
    cursor: "default",
  },
  featureIcon: { fontSize: "1.8rem", marginBottom: "0.75rem" },
  featureTitle: { fontSize: "0.95rem", fontWeight: "800", color: "#1a1a1a", marginBottom: "6px" },
  featureDesc: { fontSize: "0.78rem", color: "#555", lineHeight: "1.65" },

  /* Footer */
  footer: {
    borderTop: "2px solid #e8e0d5",
    padding: "1.2rem 2rem",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#fff",
  },
  footerText: { fontSize: "0.78rem", color: "#999" },
};