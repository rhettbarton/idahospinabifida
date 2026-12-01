import React from 'react'
import { formatWhen } from '../utils/events'

function EventList({ events }) {
  if (events.length === 0) {
    return <p className="empty-state">No upcoming events right now. Check back soon!</p>
  }
  return (
    <ul className="event-list">
      {events.map((e) => (
        <li key={e.id} className="event-card">
          <p className="event-when">{formatWhen(e)}</p>
          <h3 className="event-title">{e.title}</h3>
          {e.location && <p className="event-location">{e.location}</p>}
          {e.description && <p className="event-description">{e.description}</p>}
        </li>
      ))}
    </ul>
  )
}

export default EventList
