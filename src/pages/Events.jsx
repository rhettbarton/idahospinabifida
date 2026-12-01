import React from 'react'
import events from '../data/events.json'
import EventList from '../components/EventList'
import { upcoming } from '../utils/events'
import '../styles/Events.css'

function Events() {
  return (
    <div className="page">
      <h1>Upcoming Events</h1>
      <EventList events={upcoming(events)} />
    </div>
  )
}

export default Events
