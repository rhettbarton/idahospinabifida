import React from 'react'
import { Link } from 'react-router-dom'
import { PAGE_PHOTOS, SITE } from '../config'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import '../styles/Engagement.css'

const facebookUrl = SITE.social.find(({ label }) => label === 'Facebook')?.href

function GetInvolved() {
  return (
    <div className="page engagement-page">
      <div className={`content-photo-intro${PAGE_PHOTOS.getInvolved.src ? ' has-photo' : ''}`}>
        <header className="engagement-header">
          <p className="eyebrow">Join our community</p>
          <h1>Get Involved</h1>
          <p className="engagement-intro">
            There are many ways to get involved with {SITE.name}. 
            We rely on volunteers and sponsors for continuous improvement and to meet the needs of our community. 
            Whether you want to share your time, attend events, or become a sponsor, we welcome your support.
            <br />
            <br />
            Idaho Spina Bifida, Inc. is an qualified 501(c)(3) charity organization, and contributions are deductible for income tax purposes to the extent allowed by law. 
          </p>
        </header>
        <PhotoPlaceholder photo={PAGE_PHOTOS.getInvolved} />
      </div>

      <div className="engagement-content">
        <div className="engagement-grid">
          <section className="engagement-card">
            <h2>Volunteer</h2>
            <p>
              We have many opportunities for volunteering, including board positions, event help,
              and project committees. We can match your
              talents with our volunteer openings.
            </p>
            <a
              className="text-link"
              href={`mailto:${SITE.email}?subject=Volunteer%20inquiry`}
            >
              Please contact us →
            </a>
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
            {facebookUrl && (
              <a
                className="text-link"
                href={facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                Follow us on Facebook →
              </a>
            )}
          </section>

          <section className="engagement-card">
            <h2>Donate</h2>
            <p>
              Your contribution helps us provide essential services and support to families in need.
            </p>
            <a
              className="text-link"
              href={SITE.donateUrl || `mailto:${SITE.email}?subject=Donation%20inquiry`}
              target={SITE.donateUrl ? '_blank' : undefined}
              rel={SITE.donateUrl ? 'noopener noreferrer' : undefined}
            >
              Donate here →
            </a>
          </section>
        </div>

        <section className="sponsor-section">
          <h2>Become a Sponsor</h2>
          <p className="engagement-intro sponsor-intro">
            Our sponsors and donors fund the services Idaho Spina Bifida provides,
            including:
          </p>
          <ul className="sponsor-services">
            <li>Reaching out to parents of newly diagnosed children</li>
            <li>Providing new-family gift bags after a new birth or adoption</li>
            <li>Bringing care packages to individuals and families in the hospital</li>
            <li>Providing monthly snack and activity bags during extended clinic appointments</li>
            <li>Hosting group events to foster our community of local support</li>
            <li>Educating the public to promote awareness</li>
          </ul>
          <p className="engagement-intro sponsor-intro">We appreciate your consideration in becoming a sponsor!</p>
          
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
    </div>
  )
}

export default GetInvolved
