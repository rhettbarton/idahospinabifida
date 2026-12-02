import React from 'react'
import { SITE } from '../config'
import '../styles/ContactDetails.css'

function EmailIcon() {
  return (
    <svg className="contact-detail-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="3" y="5" width="18" height="14" rx="2" stroke="currentColor" strokeWidth="1.8" />
      <path d="m4 7 8 6 8-6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function LocationIcon() {
  return (
    <svg className="contact-detail-icon" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"
        stroke="currentColor"
        strokeWidth="1.8"
      />
      <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  )
}

function FacebookIcon() {
  return (
    <svg className="contact-detail-icon" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="currentColor"
        d="M13.5 21v-8h2.7l.4-3h-3.1V8.1c0-.9.3-1.5 1.6-1.5h1.7V3.9c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3V10H7.3v3h2.8v8h3.4Z"
      />
    </svg>
  )
}

function ContactDetails({ className }) {
  return (
    <div className={`contact-details ${className}`}>
      <a href={`mailto:${SITE.email}`} className="contact-detail-link">
        <EmailIcon />
        <span>{SITE.email}</span>
      </a>
      <div className="contact-detail-address-row">
        <LocationIcon />
        <address className="contact-detail-address">{SITE.mailingAddress}</address>
      </div>
      {SITE.social.map(({ label, href }) => (
        <a
          key={href}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          className="contact-detail-link"
        >
          {label === 'Facebook' && <FacebookIcon />}
          <span>{label}</span>
        </a>
      ))}
    </div>
  )
}

export default ContactDetails
