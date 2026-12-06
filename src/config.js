// The one place for organization details. Edit here, not in components.
import communityPreview from './dev-preview/community.svg'
import eventPreview from './dev-preview/event.svg'
import learningPreview from './dev-preview/learning.svg'
import volunteersPreview from './dev-preview/volunteers.svg'

export const USE_PREVIEW_CONTENT = import.meta.env.VITE_USE_PREVIEW_CONTENT === 'true'
const showPreviewPhotos = import.meta.env.DEV || USE_PREVIEW_CONTENT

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
    src: showPreviewPhotos ? communityPreview : '',
    alt: 'People and families in the Idaho Spina Bifida community',
  },
  events: {
    src: showPreviewPhotos ? eventPreview : '',
    alt: 'An Idaho Spina Bifida community event',
  },
  getInvolved: {
    src: showPreviewPhotos ? volunteersPreview : '',
    alt: 'Volunteers supporting Idaho Spina Bifida',
  },
  resources: {
    src: showPreviewPhotos ? learningPreview : '',
    alt: 'Resources for the Idaho Spina Bifida community',
  },
}
