import React, { useCallback, useEffect, useState } from 'react'
import '../styles/PhotoCarousel.css'

function PhotoCarousel({ photos }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPlaying, setIsPlaying] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches !== true,
  )
  const [isHovered, setIsHovered] = useState(false)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const step = useCallback(
    (direction) => {
      if (photos.length < 2) return
      setCurrentIndex((index) => (index + direction + photos.length) % photos.length)
    },
    [photos.length],
  )

  useEffect(() => {
    const motionPreference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const stopForReducedMotion = (event) => {
      if (event.matches) setIsPlaying(false)
    }
    motionPreference.addEventListener('change', stopForReducedMotion)
    return () => motionPreference.removeEventListener('change', stopForReducedMotion)
  }, [])

  useEffect(() => {
    if (!isPlaying || isHovered || lightboxOpen || photos.length < 2) return undefined
    const timer = window.setInterval(() => step(1), 5000)
    return () => window.clearInterval(timer)
  }, [isHovered, isPlaying, lightboxOpen, photos.length, step])

  useEffect(() => {
    if (!lightboxOpen) return undefined
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setLightboxOpen(false)
      if (event.key === 'ArrowLeft') step(-1)
      if (event.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [lightboxOpen, step])

  if (photos.length === 0) {
    return <p className="empty-state">No community photos available right now.</p>
  }

  const activeIndex = currentIndex % photos.length
  const current = photos[activeIndex]

  return (
    <>
      <div
        className="photo-carousel"
        role="region"
        aria-roledescription="carousel"
        aria-label="Community photos"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        onFocus={() => setIsPlaying(false)}
      >
        <div className="photo-carousel-viewport" aria-live={isPlaying ? 'off' : 'polite'}>
          <button
            className="photo-carousel-image-button"
            onClick={() => {
              setIsPlaying(false)
              setLightboxOpen(true)
            }}
            aria-label={`Open photo ${activeIndex + 1} of ${photos.length}`}
          >
            <img key={current.id} src={current.thumb} alt={current.alt} />
          </button>
          {photos.length > 1 && (
            <>
              <button
                className="photo-carousel-arrow previous"
                onClick={() => step(-1)}
                aria-label="Previous photo"
              >
                ‹
              </button>
              <button
                className="photo-carousel-arrow next"
                onClick={() => step(1)}
                aria-label="Next photo"
              >
                ›
              </button>
            </>
          )}
        </div>

        {photos.length > 1 && (
          <div className="photo-carousel-controls">
            <button
              className="photo-carousel-toggle"
              onClick={() => setIsPlaying((playing) => !playing)}
              aria-pressed={isPlaying}
            >
              {isPlaying ? 'Pause' : 'Play'} slideshow
            </button>
            <div className="photo-carousel-indicators" role="group" aria-label="Choose a photo">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  className={`photo-carousel-indicator${index === activeIndex ? ' active' : ''}`}
                  onClick={() => setCurrentIndex(index)}
                  aria-label={`Show photo ${index + 1} of ${photos.length}`}
                  aria-current={index === activeIndex ? 'true' : undefined}
                />
              ))}
            </div>
            <span className="photo-carousel-count">
              {activeIndex + 1} / {photos.length}
            </span>
          </div>
        )}
      </div>

      {lightboxOpen && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Photo viewer" onClick={() => setLightboxOpen(false)}>
          {photos.length > 1 && (
            <button
              className="lightbox-nav prev"
              onClick={(event) => { event.stopPropagation(); step(-1) }}
              aria-label="Previous photo"
            >
              ‹
            </button>
          )}
          <img
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            onClick={(event) => event.stopPropagation()}
          />
          {photos.length > 1 && (
            <button
              className="lightbox-nav next"
              onClick={(event) => { event.stopPropagation(); step(1) }}
              aria-label="Next photo"
            >
              ›
            </button>
          )}
          <button
            className="lightbox-close"
            onClick={() => setLightboxOpen(false)}
            aria-label="Close photo viewer"
          >
            ×
          </button>
        </div>
      )}
    </>
  )
}

export default PhotoCarousel
