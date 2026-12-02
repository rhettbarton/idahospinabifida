import React from 'react'
import { SITE } from '../config'
import '../styles/Footer.css'

function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="footer-logo">{SITE.name}</span>
            <p className="footer-tagline">{SITE.tagline}</p>
          </div>

          <div className="contact-links">
            <a href={`mailto:${SITE.email}`} className="contact-link">
              {SITE.email}
            </a>
            <address className="contact-address">{SITE.mailingAddress}</address>
            {SITE.social.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="contact-link"
              >
                {label}
              </a>
            ))}
          </div>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            © {new Date().getFullYear()} {SITE.name}. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer
