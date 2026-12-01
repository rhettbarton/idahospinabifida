import React, { useMemo, useState } from 'react'
import photos from '../data/photos.json'
import PhotoGrid from '../components/PhotoGrid'
import '../styles/Gallery.css'

function Gallery() {
  const albums = useMemo(
    () => [...new Set(photos.map((p) => p.album).filter(Boolean))],
    [],
  )
  const [selected, setSelected] = useState('All')
  const visible = selected === 'All' ? photos : photos.filter((p) => p.album === selected)

  return (
    <div className="page">
      <h1>Gallery</h1>

      {albums.length > 0 && (
        <div className="filters" role="group" aria-label="Filter by album">
          {['All', ...albums].map((a) => (
            <button
              key={a}
              className={`filter-chip ${selected === a ? 'active' : ''}`}
              onClick={() => setSelected(a)}
            >
              {a}
            </button>
          ))}
        </div>
      )}

      <PhotoGrid photos={visible} />
    </div>
  )
}

export default Gallery
