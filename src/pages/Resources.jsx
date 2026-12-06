import React, { useMemo } from 'react'
import { PAGE_PHOTOS, USE_PREVIEW_CONTENT } from '../config'
import resources from '../data/resources.json'
import previewResources from '../data/resources.preview.json'
import PhotoPlaceholder from '../components/PhotoPlaceholder'
import '../styles/Resources.css'

const usingPreviewResources =
  USE_PREVIEW_CONTENT || (import.meta.env.DEV && resources.length === 0)
const pageResources = usingPreviewResources ? previewResources : resources

function Resources() {
  const sections = useMemo(() => {
    const grouped = new Map()
    pageResources.forEach((resource) => {
      if (!grouped.has(resource.section)) grouped.set(resource.section, [])
      grouped.get(resource.section).push(resource)
    })
    return [...grouped.entries()]
  }, [])

  return (
    <div className="page">
      <div className={`content-photo-intro${PAGE_PHOTOS.resources.src ? ' has-photo' : ''}`}>
        <div>
          <h1>Resources</h1>
          {usingPreviewResources && (
            <p className="resource-preview-note">Sample content for preview</p>
          )}
          <p className="resources-intro">
            Browse information and support for individuals and families, organized by topic.
          </p>
        </div>
        <PhotoPlaceholder photo={PAGE_PHOTOS.resources} />
      </div>

      {sections.length === 0 ? (
        <p className="empty-state">Resources coming soon.</p>
      ) : (
        <ul className="resource-sections">
          {sections.map(([section, items]) => (
            <li key={section} className="resource-section">
              <details>
                <summary>
                  <span>{section}</span>
                  <span className="resource-count">
                    {items.length} {items.length === 1 ? 'resource' : 'resources'}
                  </span>
                </summary>
                <ul className="resource-list">
                  {items.map((resource, index) => (
                    <li key={`${resource.link}-${index}`} className="resource-item">
                      <p>{resource.description}</p>
                      <a
                        href={resource.link}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        View resource
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

export default Resources
