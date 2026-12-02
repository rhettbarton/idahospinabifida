import React from 'react'
import { PAGE_PHOTOS } from '../config'
import events from '../data/events.json'
import previewEvents from '../data/events.preview'
import EventList from '../components/EventList'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import { upcoming } from '../utils/events'
import '../styles/Events.css'

const usingPreviewEvents = import.meta.env.DEV && events.length === 0
const visibleEvents = upcoming(usingPreviewEvents ? previewEvents : events)

function Events() {
  return (
    <div className="page">
      <div className={`page-photo-layout${PAGE_PHOTOS.events.src ? ' has-photo' : ''}`}>
        <div className="page-photo-content">
          <h1>Upcoming Events</h1>
          <p className="events-intro">
            Our events bring people and families affected by spina bifida together for learning,
            connection, and community. Whether it is an educational gathering, a family-friendly
            social event, or another chance to connect, spending time together helps build
            relationships and a stronger support network. We hope you can join us.
          </p>
          {usingPreviewEvents && (
            <p className="event-preview-note">Sample events for local preview</p>
          )}
          <EventList events={visibleEvents} />
        </div>
        <PhotoPlaceholder photo={PAGE_PHOTOS.events} />
      </div>
    </div>
  )
}

export default Events
