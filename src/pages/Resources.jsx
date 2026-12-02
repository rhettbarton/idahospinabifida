import React, { useMemo, useState } from 'react'
import { PAGE_PHOTOS } from '../config'
import resources from '../data/resources.json'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import '../styles/Resources.css'

function Resources() {
  const categories = useMemo(
    () => [...new Set(resources.map((r) => r.category).filter(Boolean))].sort(),
    [],
  )
  const [selected, setSelected] = useState('All')

  const visible =
    selected === 'All' ? resources : resources.filter((r) => r.category === selected)

  return (
    <div className="page">
      <div className={`page-photo-layout${PAGE_PHOTOS.resources.src ? ' has-photo' : ''}`}>
        <div className="page-photo-content">
          <h1>Resources</h1>

          {categories.length > 1 && (
            <div className="filters" role="group" aria-label="Filter by category">
              {['All', ...categories].map((c) => (
                <button
                  key={c}
                  className={`filter-chip ${selected === c ? 'active' : ''}`}
                  onClick={() => setSelected(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          {visible.length === 0 ? (
            <p className="empty-state">Resources coming soon.</p>
          ) : (
            <ul className="resource-list">
              {visible.map((r) => (
                <li key={`${r.title}-${r.link}`} className="resource-card">
                  <h3>
                    {r.link ? (
                      <a href={r.link} target="_blank" rel="noopener noreferrer">{r.title}</a>
                    ) : (
                      r.title
                    )}
                  </h3>
                  {r.category && <span className="resource-category">{r.category}</span>}
                  {r.description && <p>{r.description}</p>}
                </li>
              ))}
            </ul>
          )}
        </div>
        <PhotoPlaceholder photo={PAGE_PHOTOS.resources} />
      </div>
    </div>
  )
}

export default Resources
