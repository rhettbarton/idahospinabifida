function dateAfterDays(days) {
  const date = new Date()
  date.setHours(0, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return date
}

function timedEvent(days, hour, details) {
  const start = dateAfterDays(days)
  start.setHours(hour)
  const end = new Date(start)
  end.setHours(end.getHours() + 1)

  return {
    ...details,
    start: start.toISOString(),
    end: end.toISOString(),
    allDay: false,
  }
}

function dateOnly(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

const picnicStart = dateAfterDays(30)
const picnicEnd = dateAfterDays(31)

export default [
  timedEvent(7, 18, {
    id: 'preview-family-connection',
    title: 'Family Connection Meetup',
    description:
      'Meet other local families, share experiences, and enjoy an informal evening together.',
    location: 'Boise, ID (sample location)',
  }),
  timedEvent(14, 18, {
    id: 'preview-education-night',
    title: 'Family Education Night',
    description:
      'A sample online gathering for families to learn, ask questions, and connect with one another.',
    location: 'Online (sample event)',
  }),
  {
    id: 'preview-community-picnic',
    title: 'Community Picnic',
    description:
      'Bring the family for a relaxed day of conversation and community. This is sample event content.',
    location: 'Boise, ID (sample location)',
    allDay: true,
    start: dateOnly(picnicStart),
    end: dateOnly(picnicEnd),
  },
]
