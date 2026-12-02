import React from 'react'
import { PAGE_PHOTOS, SITE } from '../config'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import '../styles/About.css'

// About text changes rarely, so it lives in code. Move it to a Sheet tab
// later if volunteers want to edit it.
function About() {
  return (
    <div className="page about">
      <div className={`page-photo-layout${PAGE_PHOTOS.about.src ? ' has-photo' : ''}`}>
        <div className="page-photo-content">
          <h1>About {SITE.name}</h1>
          <p>Tell your story here: who you serve, what you do, and why it matters.</p>
          <h2>Contact</h2>
          <p>
            <a href={`mailto:${SITE.email}`}>{SITE.email}</a>
            <br />
            {SITE.location}
          </p>
        </div>
        <PhotoPlaceholder photo={PAGE_PHOTOS.about} />
      </div>
    </div>
  )
}

export default About
