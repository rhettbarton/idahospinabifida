import community from '../dev-preview/community.svg'
import event from '../dev-preview/event.svg'
import learning from '../dev-preview/learning.svg'
import volunteers from '../dev-preview/volunteers.svg'

function previewPhoto(id, src, alt) {
  return { id, src, thumb: src, width: 800, height: 600, alt }
}

export default [
  previewPhoto('preview-community-1', community, 'Sample community photo placeholder'),
  previewPhoto('preview-event-1', event, 'Sample community event photo placeholder'),
  previewPhoto('preview-volunteers-1', volunteers, 'Sample volunteer photo placeholder'),
  previewPhoto('preview-learning-1', learning, 'Sample resource photo placeholder'),
  previewPhoto('preview-community-2', community, 'Sample family gathering photo placeholder'),
  previewPhoto('preview-event-2', event, 'Sample group activity photo placeholder'),
]
