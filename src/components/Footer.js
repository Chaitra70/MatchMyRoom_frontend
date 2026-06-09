import React from "react";
import {
  FaInstagram,
  FaFacebookF
} from "react-icons/fa";
import { MdEmail, MdPhone, MdLocationOn } from "react-icons/md";
import { useNavigate, Link } from "react-router-dom";

export default function Footer() {

  const navigate = useNavigate();

  const handleSocialClick = (platform) => {
    const socialLinks = {
      instagram: "https://www.instagram.com/matchmyroom",
      facebook: "https://www.facebook.com/matchmyroom"
    };
    
    if (socialLinks[platform]) {
      window.open(socialLinks[platform], "_blank", "noopener,noreferrer");
    }
  };

  return (
    <>
      <style>
        {`
        .footer-link:hover{
          text-decoration: underline;
        }
        .social-icon-box:hover {
          transform: translateY(-3px);
          background-color: #ea8c47;
          color: #ea8c47;
          border-color: #ea8c47;
        }
        `}
      </style>

      <footer style={styles.footer}>
        <div style={styles.container}>
          
          {/* Left Section */}
          <div>
            <h2 style={styles.logo}>MatchMyRoom</h2>
            <p style={styles.tagline}>Find your perfect PG & Roommate</p>

            <div style={styles.contactItem}>
              <MdEmail style={styles.icon} />
              <Link
                to={{ pathname: "https://www.google.com" }}
                target="_blank"
                style={styles.link}
              >
                matchmyroom@gmail.com
              </Link>
            </div>

            <div style={styles.contactItem}>
              <MdPhone style={styles.icon} />
              <Link
                to={{ pathname: "tel:+911234567890" }}
                style={styles.link}
              >
                +91 1234567890
              </Link>
            </div>

            <div style={styles.contactItem}>
              <MdLocationOn style={styles.icon} />
              <Link
                to={{ pathname: "https://www.google.com/maps/search/India" }}
                target="_blank"
                style={styles.link}
              >
                India
              </Link>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 style={styles.heading}>Quick Links</h3>
            <ul style={styles.ul}>
              <li className="footer-link" onClick={() => navigate("/about")}>About Us</li>
            </ul>
          </div>

          {/* Social Section */}
          <div>
            <h3 style={styles.heading}>Connect With Us</h3>
            <p style={styles.socialText}>
              Follow us on social media for updates and inspiration
            </p>

            <div style={styles.socialIcons}>
              <div 
                className="social-icon-box"
                style={styles.iconBox}
                onClick={() => handleSocialClick("instagram")}
              >
                <FaInstagram />
              </div>
              <div 
                className="social-icon-box"
                style={styles.iconBox}
                onClick={() => handleSocialClick("facebook")}
              >
                <FaFacebookF />
              </div>
            </div>
          </div>
        </div>

        {/* Bottom */}
        <div style={styles.bottom}>
          © 2026 <span style={{ color: "#e76d13" }}>MatchMyRoom</span>. All rights reserved.
        </div>
      </footer>
    </>
  );
}

const styles = {
  footer: {
    backgroundColor: "#edc69e",
    padding: "70px 40px 20px 40px",
    borderTop: "1px solid #a4acb5"
  },
  container: {
    maxWidth: "1200px",
    margin: "auto",
    display: "grid",
    gridTemplateColumns: "1.5fr 1fr 1fr",
    gap: "60px"
  },
  logo: {
    fontSize: "30px",
    fontWeight: "700",
    color: "#e76d13",
    marginBottom: "10px"
  },
  tagline: {
    fontStyle: "italic",
    color: "#e76d13",
    marginBottom: "25px"
  },
  contactItem: {
    display: "flex",
    alignItems: "center",
    gap: "12px",
    marginBottom: "14px",
    color: "#101111",
    fontSize: "15px"
  },
  icon: {
    color: "#ea8c47",
    fontSize: "20px",
    minWidth: "22px"
  },
  heading: {
    color: "#e76d13",
    marginBottom: "20px",
    fontSize: "18px"
  },
  ul: {
    listStyle: "none",
    padding: 0,
    lineHeight: "2.2",
    color: "#101111",
    cursor: "pointer"
  },
  socialText: {
    color: "#101111",
    marginBottom: "20px"
  },
  socialIcons: {
    display: "flex",
    gap: "15px",
    flexWrap: "wrap"
  },
  iconBox: {
    width: "45px",
    height: "45px",
    backgroundColor: "#FAFBFB",
    border: "1px solid #a4acb5",
    borderRadius: "14px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    color: "#ea8c47",
    cursor: "pointer",
    transition: "0.3s"
  },
  bottom: {
    borderTop: "1px solid #a4acb5",
    marginTop: "50px",
    paddingTop: "20px",
    textAlign: "center",
    color: "#101111",
    fontSize: "14px"
  },
  link: {
    color: "#101111",
    textDecoration: "none",
    transition: "color 0.3s"
  }
};