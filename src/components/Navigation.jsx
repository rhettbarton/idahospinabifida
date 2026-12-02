import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SITE } from '../config'
import '../styles/Navigation.css'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/resources', label: 'Resources' },
  { to: '/events', label: 'Events' },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/about', label: 'About' },
]

function Navigation() {
  const location = useLocation()

  return (
    <nav className="navigation" aria-label="Main">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          <img
            src="/logos/Big Teal Idaho Spina Bifida Logo.png"
            alt=""
            aria-hidden="true"
          />
          <span>{SITE.name}</span>
        </Link>

        <div className="nav-links">
          {LINKS.map(({ to, label }) => (
            <Link
              key={to}
              to={to}
              className={`nav-link ${location.pathname === to ? 'active' : ''}`}
            >
              {label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  )
}

export default Navigation
