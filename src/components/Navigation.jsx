import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SITE } from '../config'
import '../styles/Navigation.css'

const LINKS = [
  { to: '/', label: 'Home' },
  { to: '/resources', label: 'Resources' },
  { to: '/events', label: 'Events' },
  { to: '/gallery', label: 'Gallery' },
  { to: '/get-involved', label: 'Get Involved' },
  { to: '/about', label: 'About' },
]

function Navigation() {
  const location = useLocation()

  return (
    <nav className="navigation" aria-label="Main">
      <div className="nav-container">
        <Link to="/" className="nav-logo">
          {SITE.name}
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
