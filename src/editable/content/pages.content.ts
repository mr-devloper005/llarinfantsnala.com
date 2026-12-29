import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const pagesContent = {
  home: {
    metadata: {
      title: 'Business listings and PDF documents',
      description: 'Browse business listings and read or download PDF documents by category, publisher or keyword.',
      openGraphTitle: 'Business listings and PDF documents',
      openGraphDescription: 'Browse business listings and read or download PDF documents by category, publisher or keyword.',
      keywords: ['business listings', 'business directory', 'pdf documents', 'pdf library'],
    },
    hero: {
      title: ['Find', 'local businesses', 'and useful PDF documents in one place'],
      description: 'Browse business listings with contact details and maps, or open a document and read it on the page.',
    },
    intro: {
      paragraphs: ['Browse business listings with contact details and maps, or open a document and read it on the page.'],
    },
  },
  about: {
    description: `${slot4BrandConfig.siteName} publishes business listings and PDF documents, sorted by category and publisher.`,
    paragraphs: [
      'Each listing brings together what a business has shared about itself: an address, a phone number, a website and photos.',
      'Each document opens on its own page, where you can read it in the browser or open the full PDF.',
    ],
    values: [
      { title: 'Business listings', description: 'Find a business by category, see it on a map and contact it directly.', href: '/listing', linkLabel: 'Browse listings' },
      { title: 'PDF library', description: 'Guides, reports and reference documents you can read online.', href: '/pdf', linkLabel: 'Browse PDFs' },
      { title: 'Search', description: 'Look up any post by keyword, category or publisher.', href: '/search', linkLabel: 'Search posts' },
    ],
  },
  contact: {
    eyebrow: `Contact ${slot4BrandConfig.siteName}`,
    title: 'Get in touch',
    description: 'Ask a question, report a problem with a post, or request a change to a listing.',
    formTitle: 'Send a message',
  },

  search: {
    metadata: {
      title: 'Search',
      description: 'Search posts, topics, categories, and content across the site.',
    },
    hero: {
      placeholder: 'Keyword, business or publisher',
    },
    resultsTitle: 'Latest posts',
  },
  create: {
    metadata: {
      title: 'Create',
      description: 'Create and submit new content for the site.',
    },
    locked: {
      title: 'Log in to write a post',
      description: 'Use your account to open the editor and prepare a draft.',
    },
    hero: {
      title: 'Write a draft',
      description: 'Fill in the details below. Drafts are saved in this browser only; they are not published to the site.',
    },
    submitLabel: 'Save draft',
    successTitle: 'Draft saved in this browser.',
  },
  auth: {
    login: {
      metadataDescription: 'Login page for this site.',
      title: 'Welcome back',
      description: 'Log in to write and save drafts.',
      formTitle: 'Log in',
      submitLabel: 'Log in',
      noAccount: 'No account matched these details. Create an account first, then log in.',
      success: 'Login successful. Redirecting...',
      createCta: 'Create an account',
    },
    signup: {
      metadataDescription: 'Signup page for this site.',
      title: 'Create your account',
      description: 'An account lets you write and save drafts in this browser.',
      formTitle: 'Create account',
      submitLabel: 'Create account',
      passwordShort: 'Use at least 4 characters for the password.',
      success: 'Account created successfully. Redirecting...',
      loginCta: 'Log in',
    },
  },
  detailPages: {
    article: {
      relatedTitle: 'Related articles',
      fallbackTitle: 'Article details',
    },
    listing: {
      relatedTitle: 'Related listings',
      fallbackTitle: 'Listing details',
    },
    image: {
      relatedTitle: 'Related visuals',
      fallbackTitle: 'Image details',
    },
    profile: {
      relatedTitle: 'Suggested articles',
      fallbackDescription: 'Profile details will appear here once available.',
      visitButton: 'Visit Official Site',
    },
  },
} as const
