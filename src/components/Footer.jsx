import React from 'react'
import { SITE } from '../config'
import ContactDetails from './ContactDetails'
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

          <ContactDetails className="footer-contact-details" />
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
