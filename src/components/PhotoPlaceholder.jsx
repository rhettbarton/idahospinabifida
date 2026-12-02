import React from 'react'
import '../styles/PhotoPlaceholder.css'

function PhotoPlaceholder({ photo }) {
  if (!photo.src) return null

  return (
    <figure className="page-photo">
      <img src={photo.src} alt={photo.alt} />
    </figure>
  )
}

export default PhotoPlaceholder
