import React from 'react'
import { SITE } from '../config'
import ContactDetails from './ContactDetails'
import sponsors from '../data/sponsors.json'
import previewSponsors from '../data/sponsors.preview'
import '../styles/Footer.css'

const usingPreviewSponsors = import.meta.env.DEV && sponsors.length === 0
const displayedSponsors = usingPreviewSponsors ? previewSponsors : sponsors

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

        {displayedSponsors.length > 0 && (
          <section className="footer-sponsors" aria-labelledby="footer-sponsors-heading">
            <h2 id="footer-sponsors-heading">Thanks to our sponsors</h2>
            {usingPreviewSponsors && (
              <p className="footer-sponsor-preview-note">Sample logos for local preview</p>
            )}
            <ul className="footer-sponsor-list">
              {displayedSponsors.map((sponsor) => (
                <li key={sponsor.id} className="footer-sponsor">
                  <img src={sponsor.image} alt={sponsor.alt} loading="lazy" />
                </li>
              ))}
            </ul>
          </section>
        )}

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
