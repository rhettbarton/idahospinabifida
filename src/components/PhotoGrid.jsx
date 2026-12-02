import React, { useCallback, useEffect, useState } from 'react'
import '../styles/PhotoReel.css'

function PhotoGrid({ photos }) {
  const [active, setActive] = useState(null) // index of open photo, or null

  const close = useCallback(() => setActive(null), [])
  const step = useCallback(
    (dir) => setActive((i) => (i + dir + photos.length) % photos.length),
    [photos.length],
  )

  useEffect(() => {
    if (active === null) return
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowLeft') step(-1)
      if (e.key === 'ArrowRight') step(1)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [active, close, step])

  if (photos.length === 0) {
    return <p className="empty-state">Photos from our community will appear here.</p>
  }

  const current = active !== null ? photos[active] : null

  return (
    <>
      <div className="photo-reel">
        {photos.map((p, i) => (
          <button
            key={p.id}
            className="photo-tile"
            onClick={() => setActive(i)}
            aria-label={p.alt || 'Open photo'}
          >
            <img src={p.thumb} alt={p.alt} loading="lazy" />
          </button>
        ))}
      </div>

      {current && (
        <div className="lightbox" role="dialog" aria-modal="true" onClick={close}>
          <button className="lightbox-nav prev" onClick={(e) => { e.stopPropagation(); step(-1) }} aria-label="Previous photo">‹</button>
          <img
            src={current.src}
            alt={current.alt}
            width={current.width}
            height={current.height}
            onClick={(e) => e.stopPropagation()}
          />
          <button className="lightbox-nav next" onClick={(e) => { e.stopPropagation(); step(1) }} aria-label="Next photo">›</button>
          <button className="lightbox-close" onClick={close} aria-label="Close">×</button>
        </div>
      )}
    </>
  )
}

export default PhotoGrid
