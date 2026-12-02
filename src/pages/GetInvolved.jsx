import React from 'react'
import { Link } from 'react-router-dom'
import { PAGE_PHOTOS, SITE } from '../config'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import '../styles/Engagement.css'

function GetInvolved() {
  return (
    <div className="page engagement-page">
      <div className={`page-photo-layout${PAGE_PHOTOS.getInvolved.src ? ' has-photo' : ''}`}>
        <div className="page-photo-content">
          <header className="engagement-header">
            <p className="eyebrow">Join our community</p>
            <h1>Get Involved</h1>
            <p className="engagement-intro">
              Help {SITE.name} build connection, share resources, and create
              meaningful opportunities for people with spina bifida and their families.
            </p>
          </header>

          <div className="engagement-grid">
            <section className="engagement-card">
              <h2>Volunteer</h2>
              <p>
                Share your time and talents at community events, family activities,
                fundraisers, and outreach efforts.
              </p>
            </section>

            <section className="engagement-card">
              <h2>Attend an Event</h2>
              <p>
                Meet other families, learn from experts, and stay connected through
                the Idaho spina bifida community.
              </p>
              <Link className="text-link" to="/events">View upcoming events →</Link>
            </section>

            <section className="engagement-card">
              <h2>Spread Awareness</h2>
              <p>
                Follow and share our updates to help more families find information,
                support, and community.
              </p>
            </section>
          </div>

          <section className="sponsor-section">
            <h2>Become a Sponsor</h2>
            <p className="engagement-intro sponsor-intro">
              Sponsorship helps {SITE.name} provide resources, host events, and
              strengthen support for individuals and families across Idaho.
            </p>
            <div className="engagement-grid">
              <section className="engagement-card">
                <h3>Event Sponsor</h3>
                <p>Support a program or community gathering with direct visibility for your organization.</p>
              </section>
              <section className="engagement-card">
                <h3>Annual Partner</h3>
                <p>Make a lasting impact throughout the year with support across programs and outreach.</p>
              </section>
              <section className="engagement-card">
                <h3>In-Kind Support</h3>
                <p>Contribute goods or services that help us serve families and deliver events.</p>
              </section>
            </div>
          </section>

          <section className="engagement-cta">
            <div>
              <h2>Want to help or sponsor?</h2>
              <p>Tell us how you would like to contribute or ask about sponsorship opportunities.</p>
            </div>
            <div className="cta-buttons">
              <a className="btn btn-primary" href={`mailto:${SITE.email}?subject=Get%20involved%20inquiry`}>
                Contact Us
              </a>
              {SITE.donateUrl && (
                <a className="btn btn-secondary" href={SITE.donateUrl} target="_blank" rel="noopener noreferrer">
                  Donate
                </a>
              )}
            </div>
          </section>
        </div>
        <PhotoPlaceholder photo={PAGE_PHOTOS.getInvolved} />
      </div>
    </div>
  )
}

export default GetInvolved
