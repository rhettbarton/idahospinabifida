import React from 'react'
import { Link } from 'react-router-dom'
import { SITE } from '../config'
import events from '../data/events.json'
import photos from '../data/photos.json'
import EventList from '../components/EventList'
import { upcoming } from '../utils/events'
import '../styles/Home.css'
import '../styles/Events.css'

function Home() {
  const nextEvents = upcoming(events).slice(0, 3)
  const recentPhotos = photos.slice(0, 6)

  return (
    <div className="home">
      <section className="hero-section">
        <div className="hero-content">
          <h1 className="tagline">{SITE.name}</h1>
          <p className="subtitle">{SITE.tagline}</p>
          <div className="cta-buttons">
            <Link to="/resources" className="btn btn-primary">Find Resources</Link>
            <Link to="/events" className="btn btn-secondary">Upcoming Events</Link>
            {SITE.donateUrl && (
              <a href={SITE.donateUrl} className="btn btn-secondary" target="_blank" rel="noopener noreferrer">
                Donate
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="home-section">
        <div className="section-header">
          <h2>Coming Up</h2>
          <Link to="/events">All events →</Link>
        </div>
        <EventList events={nextEvents} />
      </section>

      {recentPhotos.length > 0 && (
        <section className="home-section">
          <div className="section-header">
            <h2>Recent Photos</h2>
            <Link to="/gallery">Full gallery →</Link>
          </div>
          <div className="photo-strip">
            {recentPhotos.map((p) => (
              <Link to="/gallery" key={p.id}>
                <img src={p.thumb} alt={p.alt} loading="lazy" />
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

export default Home
