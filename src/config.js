// The one place for organization details. Edit here, not in components.
const devPhoto = (filename) =>
  import.meta.env.DEV ? `/src/dev-preview/${filename}.svg` : ''

export const SITE = {
  name: 'Idaho Spina Bifida',
  tagline: 'Our Mission: Idaho Spina Bifida supports and educates families and individuals in Idaho who are affected by Spina Bifida.​',
  email: 'idahospinabifida@gmail.com',
  mailingAddress: 'Idaho Spina Bifida\nPO Box 191251\nBoise, ID 83719-1251',
  donateUrl: 'https://www.zeffy.com/en-US/donation-form/ill-be-there-for-you', // leave empty to hide the Donate button
  social: [
    { label: 'Facebook', href: 'https://www.facebook.com/IdahoSpinaBifida/' },
  ],
  // Events are displayed in this time zone regardless of the visitor's.
  timeZone: 'America/Boise',
}

export const PAGE_PHOTOS = {
  about: {
    src: devPhoto('community'),
    alt: 'People and families in the Idaho Spina Bifida community',
  },
  events: {
    src: devPhoto('event'),
    alt: 'An Idaho Spina Bifida community event',
  },
  getInvolved: {
    src: devPhoto('volunteers'),
    alt: 'Volunteers supporting Idaho Spina Bifida',
  },
  resources: {
    src: devPhoto('learning'),
    alt: 'Resources for the Idaho Spina Bifida community',
  },
}
