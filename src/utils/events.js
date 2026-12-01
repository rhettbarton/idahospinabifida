import { SITE } from '../config'

// All-day events arrive as "YYYY-MM-DD"; build them as local dates so they
// don't shift a day. Timed events arrive as ISO strings with an offset.
function parse(value, allDay) {
  if (allDay) {
    const [y, m, d] = value.split('-').map(Number)
    return new Date(y, m - 1, d)
  }
  return new Date(value)
}

export function formatWhen(event) {
  const start = parse(event.start, event.allDay)
  const dateOpts = { weekday: 'short', month: 'short', day: 'numeric' }
  if (event.allDay) {
    return start.toLocaleDateString('en-US', dateOpts)
  }
  const tz = { timeZone: SITE.timeZone }
  const date = start.toLocaleDateString('en-US', { ...dateOpts, ...tz })
  const time = start.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    ...tz,
  })
  return `${date} · ${time}`
}

// Drops events that ended since the last build (builds run nightly or on demand).
// For all-day events, Google's end date is exclusive, so this is correct.
export function upcoming(events) {
  const now = Date.now()
  return events.filter((e) => parse(e.end ?? e.start, e.allDay).getTime() >= now)
}
