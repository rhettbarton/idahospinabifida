import React from 'react'
import { SITE, USE_PREVIEW_CONTENT } from '../config'
import ContactDetails from '../components/ContactDetails'
import directors from '../data/directors.json'
import previewDirectors from '../data/directors.preview'
import '../styles/About.css'

const storyVideoUrl =
  'https://www.ktvb.com/video/news/local/outreach/sevens-hero/moms-start-spina-bifida-support-group/277-847105'
const usingPreviewDirectors =
  USE_PREVIEW_CONTENT || (import.meta.env.DEV && directors.length === 0)
const displayedDirectors = usingPreviewDirectors ? previewDirectors : directors

function About() {
  return (
    <div className="page about">
      <h1>About {SITE.name}</h1>

      <section className="about-section">
        <h2>Our mission</h2>
        <p>{SITE.tagline.replace(/^Our Mission:\s*/, '')}</p>
      </section>

      <section className="about-section">
        <h2>Independent and Idaho-focused</h2>
        <p>
          Idaho Spina Bifida, Inc. is an qualified 501(c)(3) charity organization, and contributions are deductible for income tax purposes to the extent allowed by law. All of the funds raised by Idaho Spina Bifida are used to support local families and individuals affected by spina bifida. We are not affiliated with any other national or international spina bifida organizations.
        </p>
      </section>

      <section className="about-section">
        <h2>Our story</h2>
        <p>
          Idaho Spina Bifida, Inc. was founded in 2015 by a group of parents who wanted to create a supportive community for their children who have spina bifida.
        </p>
        <p>
          <a href={storyVideoUrl} target="_blank" rel="noopener noreferrer">
            Watch the KTVB story about the creation of Idaho Spina Bifida
          </a>
        </p>
      </section>

      <section className="about-section">
        <h2>Meet our directors</h2>
        {usingPreviewDirectors && (
          <p className="director-preview-note">Sample profiles for preview</p>
        )}
        {displayedDirectors.length > 0 ? (
          <ul className="director-list">
            {displayedDirectors.map((director) => (
              <li key={director.id} className="director-card">
                <img src={director.photo} alt={director.name} loading="lazy" />
                <div className="director-details">
                  <h3>{director.name}</h3>
                  <p>{director.description}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty-state">Director profiles will appear here soon.</p>
        )}
      </section>

      <section className="about-section">
        <h2>Contact</h2>
        <ContactDetails className="about-contact-details" />
      </section>
    </div>
  )
}

export default About
