import React, { useState } from "react";
import { Box, Container } from "@mui/material";
import { Link } from "react-router-dom";
import FacebookIcon from "@mui/icons-material/Facebook";
import TwitterIcon from "@mui/icons-material/Twitter";
import InstagramIcon from "@mui/icons-material/Instagram";
import YouTubeIcon from "@mui/icons-material/YouTube";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import { useGlobals } from "../../hooks/useGlobals"; // @ts-ignore
import "../../../css/footer.css";

export default function Footer() {
  const { authMember } = useGlobals();
  const [email, setEmail] = useState<string>("");
  const [subscribed, setSubscribed] = useState<boolean>(false);

  const handleNewsletterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim() || !email.includes("@")) return;
    setSubscribed(true);
    setEmail("");
  };

  return (
    <footer className="furnova-footer">
      <Container maxWidth="lg">
        {/* TOP BRAND, NAVIGATION & SHOWROOM GRID */}
        <div className="footer-main-grid">
          {/* COLUMN 1: BRAND IDENTITY & SOCIALS */}
          <div className="footer-brand-col">
            <Link to="/" className="footer-brand-link">
              <svg
                className="footer-brand-icon"
                width="30"
                height="30"
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <rect
                  x="1.5"
                  y="1.5"
                  width="29"
                  height="29"
                  rx="8"
                  stroke="#CC7055"
                  strokeWidth="1.5"
                />
                <path
                  d="M9.5 14.5V11.5C9.5 9.84315 10.8431 8.5 12.5 8.5H19.5C21.1569 8.5 22.5 9.84315 22.5 11.5V14.5"
                  stroke="#F8F7FC"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
                <path
                  d="M7.5 15.5C7.5 14.6716 8.17157 14 9 14H23C23.8284 14 24.5 14.6716 24.5 15.5V18.5C24.5 19.6046 23.6046 20.5 22.5 20.5H9.5C8.39543 20.5 7.5 19.6046 7.5 18.5V15.5Z"
                  fill="#CC7055"
                  fillOpacity="0.28"
                  stroke="#F8F7FC"
                  strokeWidth="1.6"
                />
                <path
                  d="M11 20.5V24M21 20.5V24"
                  stroke="#CC7055"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                />
              </svg>
              <span className="footer-wordmark">
                FURNOVA<span className="footer-dot">.</span>
              </span>
            </Link>

            <p className="footer-tagline">
              Crafting architectural living spaces with sustainably sourced
              hardwoods, tactile upholstery, and enduring Scandinavian
              restraint.
            </p>

            <div className="footer-socials" aria-label="Social media links">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FURNOVA on Facebook"
              >
                <FacebookIcon sx={{ fontSize: 18 }} />
              </a>
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FURNOVA on Twitter"
              >
                <TwitterIcon sx={{ fontSize: 18 }} />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FURNOVA on Instagram"
              >
                <InstagramIcon sx={{ fontSize: 18 }} />
              </a>
              <a
                href="https://youtube.com"
                target="_blank"
                rel="noreferrer"
                aria-label="FURNOVA on YouTube"
              >
                <YouTubeIcon sx={{ fontSize: 18 }} />
              </a>
            </div>
          </div>

          {/* COLUMN 2: SHOWROOM NAVIGATION */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">Showroom</h4>
            <nav className="footer-nav-list" aria-label="Footer navigation">
              <Link to="/">Home</Link>
              <Link to="/products">Collection</Link>
              {authMember && <Link to="/orders">Orders</Link>}
              {authMember && <Link to="/member-page">My Account</Link>}
              <Link to="/help">Concierge</Link>
            </nav>
          </div>

          {/* COLUMN 3: CLIENT CARE */}
          <div className="footer-links-col">
            <h4 className="footer-col-title">Client Care</h4>
            <nav className="footer-nav-list" aria-label="Client care links">
              <Link to="/help?tab=terms">Terms &amp; Policies</Link>
              <Link to="/help?tab=faq">White-Glove Delivery</Link>
              <Link to="/help?tab=faq">Material &amp; Care FAQ</Link>
              <Link to="/help?tab=contact">Request Swatches</Link>
            </nav>
          </div>

          {/* COLUMN 4: VISIT US & JOURNAL */}
          <div className="footer-visit-col">
            <h4 className="footer-col-title">Visit Us</h4>
            <ul className="footer-contact-list">
              <li>
                <span className="contact-key">L.</span>
                <span>42 Itaewon-ro, Yongsan-gu, Seoul</span>
              </li>
              <li>
                <span className="contact-key">P.</span>
                <span>+82 2-794-8820</span>
              </li>
              <li>
                <span className="contact-key">E.</span>
                <span>concierge@furnova.design</span>
              </li>
              <li>
                <span className="contact-key">H.</span>
                <span>Tue – Sun, 10:00 – 20:00</span>
              </li>
            </ul>

            <form
              className="footer-journal-form"
              onSubmit={handleNewsletterSubmit}
              aria-label="Atelier journal subscription"
            >
              <span className="journal-label">ATELIER DISPATCH</span>
              {subscribed ? (
                <div className="journal-confirmed">
                  <CheckCircleOutlineIcon sx={{ fontSize: 16 }} />
                  <span>Thank you for joining our dispatch.</span>
                </div>
              ) : (
                <div className="journal-input-row">
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email for seasonal editions..."
                    aria-label="Email address"
                  />
                  <button type="submit" aria-label="Subscribe">
                    <ArrowForwardIcon sx={{ fontSize: 16 }} />
                  </button>
                </div>
              )}
            </form>
          </div>
        </div>

        {/* BOTTOM COPYRIGHT BAR */}
        <Box className="footer-bottom-bar">
          <span>
            &copy; {new Date().getFullYear()} FURNOVA Architectural Living. All
            rights reserved.
          </span>
          <div className="footer-legal-links">
            <Link to="/help?tab=terms">Privacy &amp; Terms</Link>
            <span>•</span>
            <Link to="/help?tab=contact">Showroom Concierge</Link>
          </div>
        </Box>
      </Container>
    </footer>
  );
}
