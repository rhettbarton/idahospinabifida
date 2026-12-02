import React from 'react'
import { Link } from 'react-router-dom'
import { SITE } from '../config'
import photos from '../data/photos.json'
import PhotoGrid from '../components/PhotoGrid'
import '../styles/Home.css'

function Home() {
  const recentPhotos = photos.slice(0, 12)

  return (
    <div className="home">
      <section className="hero-section">
        <div className="hero-content">
          <img
            className="hero-logo"
            src="/logos/Big Teal Idaho Spina Bifida Logo.png"
            alt="Idaho Spina Bifida logo"
          />
          <h1 className="tagline">{SITE.name}</h1>
          <p className="subtitle">{SITE.tagline}</p>
          <div className="cta-buttons">
            <Link to="/resources" className="btn btn-primary">Find Resources</Link>
            <Link to="/get-involved" className="btn btn-secondary">Get Involved</Link>
          </div>
        </div>
      </section>

      <section className="home-section">
        <PhotoGrid photos={recentPhotos} />
      </section>
    </div>
  )
}

export default Home
