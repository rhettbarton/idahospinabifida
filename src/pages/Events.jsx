import React from 'react'
import { PAGE_PHOTOS } from '../config'
import events from '../data/events.json'
import EventList from '../components/EventList'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import { upcoming } from '../utils/events'
import '../styles/Events.css'

function Events() {
  return (
    <div className="page">
      <div className={`page-photo-layout${PAGE_PHOTOS.events.src ? ' has-photo' : ''}`}>
        <div className="page-photo-content">
          <h1>Upcoming Events</h1>
          <EventList events={upcoming(events)} />
        </div>
        <PhotoPlaceholder photo={PAGE_PHOTOS.events} />
      </div>
    </div>
  )
}

export default Events
