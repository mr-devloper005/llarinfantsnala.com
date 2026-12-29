import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'

export const taskNavLabel: Record<TaskKey, string> = {
  listing: 'Listings',
  pdf: 'PDFs',
  article: 'Articles',
  classified: 'Classifieds',
  image: 'Images',
  profile: 'Profiles',
  sbm: 'Bookmarks',
}

export const enabledTasks = SITE_CONFIG.tasks.filter((task) => task.enabled)
