import { slot4BrandConfig } from '@/editable/theme/brand.config'

export const globalContent = {
  site: {
    name: slot4BrandConfig.siteName,
    tagline: slot4BrandConfig.tagline || 'Business listings and PDF documents',
    domain: slot4BrandConfig.domain,
    baseUrl: slot4BrandConfig.baseUrl,
  },
  nav: {
    tagline: slot4BrandConfig.tagline,
    primaryLinks: [
      { label: 'Home', href: '/' },
      { label: 'Listings', href: '/listing' },
      { label: 'PDFs', href: '/pdf' },
      { label: 'About', href: '/about' },
    ],
    actions: {
      primary: { label: 'Start exploring', href: '/' },
      secondary: { label: 'Submit', href: '/contact' },
    },
  },
  footer: {
    tagline: slot4BrandConfig.tagline,
    description: 'Business listings and PDF documents, sorted by category and publisher.',
    columns: [
      {
        title: 'Explore',
        links: [
          { label: 'Listings', href: '/listing' },
          { label: 'PDFs', href: '/pdf' },
        ],
      },
      {
        title: 'Site',
        links: [
          { label: 'About', href: '/about' },
          { label: 'Contact', href: '/contact' },
        ],
      },
    ],
    bottomNote: '',
  },
  commonLabels: {
    readMore: 'Read more',
    viewAll: 'View all',
    explore: 'Explore',
    latest: 'Latest',
    related: 'Related',
    published: 'Published',
  },
} as const
