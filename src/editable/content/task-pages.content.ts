import type { TaskKey } from '@/lib/site-config'

export type TaskPageVoice = {
  eyebrow: string
  headline: string
  description: string
  filterLabel: string
  secondaryNote: string
  chips: string[]
}

export const taskPageVoices = {
  article: {
    eyebrow: 'Reading desk',
    headline: 'Articles',
    description: 'Guides, explainers and longer reads.',
    filterLabel: 'Choose article topic',
    secondaryNote: '',
    chips: [],
  },
  classified: {
    eyebrow: 'Notice board',
    headline: 'Classifieds',
    description: 'Offers, notices and other time-sensitive posts.',
    filterLabel: 'Filter classified category',
    secondaryNote: '',
    chips: [],
  },
  sbm: {
    eyebrow: 'Saved resources',
    headline: 'Bookmarks',
    description: 'Links, tools and references worth saving.',
    filterLabel: 'Filter collection',
    secondaryNote: '',
    chips: [],
  },
  profile: {
    eyebrow: 'People and profiles',
    headline: 'Profiles',
    description: 'The people and brands behind the posts.',
    filterLabel: 'Filter profile category',
    secondaryNote: '',
    chips: [],
  },
  pdf: {
    eyebrow: 'Document library',
    headline: 'PDF library',
    description: 'Guides, reports and reference documents you can read online or open as a PDF.',
    filterLabel: 'Filter document type',
    secondaryNote: '',
    chips: [],
  },
  listing: {
    eyebrow: 'Business directory',
    headline: 'Business listings',
    description: 'Find a business by category, see where it is and contact it directly.',
    filterLabel: 'Filter business category',
    secondaryNote: '',
    chips: [],
  },
  image: {
    eyebrow: 'Visual gallery',
    headline: 'Images',
    description: 'Photo posts and galleries.',
    filterLabel: 'Filter visual category',
    secondaryNote: '',
    chips: [],
  },
} satisfies Record<TaskKey, TaskPageVoice>
