import type { SitePost } from '@/lib/site-connector'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { getPostImages, getPostTaskKey } from '@/lib/task-data'
import { toPlainText } from '@/editable/cards/PostCards'

/*
  Read-only view helpers over the backend post payload. Every helper returns an
  empty value when the backend sends nothing — never a made-up stand-in.
*/

/** Set to false to hide publish dates and times across the whole site. */
export const SHOW_PUBLISH_DATES = true

export const contentOf = (post: SitePost): Record<string, unknown> =>
  post.content && typeof post.content === 'object' ? post.content : {}

export const asText = (value: unknown) => (typeof value === 'string' ? value.trim() : '')

export const fieldOf = (post: SitePost, keys: string[]) => {
  const content = contentOf(post)
  for (const key of keys) {
    const value = asText(content[key])
    if (value) return value
  }
  return ''
}

export const taskRoute = (task: TaskKey) => SITE_CONFIG.tasks.find((item) => item.key === task)?.route || `/${task}`

export const hrefFor = (post: SitePost, fallbackTask: TaskKey) =>
  `${taskRoute(getPostTaskKey(post) || fallbackTask)}/${encodeURIComponent(post.slug)}`

export const imagesOf = (post: SitePost) => {
  const extra = ['featuredImage', 'thumbnail', 'avatar']
    .map((key) => asText(contentOf(post)[key]))
    .filter((url) => /^(https?:\/\/|\/)/i.test(url))
  return Array.from(new Set([...getPostImages(post), ...extra]))
}

export const excerptOf = (post: SitePost, limit = 170) => {
  const text = toPlainText(post.summary || fieldOf(post, ['description', 'excerpt', 'body']))
  if (text.length <= limit) return text
  return `${text.slice(0, limit).replace(/\s+\S*$/, '')}…`
}

export const categoryOf = (post: SitePost) => {
  const raw = asText(contentOf(post).category)
  if (!raw) return null
  const slug = normalizeCategory(raw)
  return { slug, name: CATEGORY_OPTIONS.find((item) => item.slug === slug)?.name || raw }
}

export const publisherOf = (post: SitePost) => asText(post.authorName) || fieldOf(post, ['author'])

export const publisherHref = (name: string) => `/search?author=${encodeURIComponent(name)}`

export const publishedOf = (post: SitePost) => {
  if (!SHOW_PUBLISH_DATES || !post.publishedAt) return null
  const date = new Date(post.publishedAt)
  if (Number.isNaN(date.getTime())) return null
  return {
    iso: date.toISOString(),
    date: new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(date),
    time: new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'UTC' }).format(date),
  }
}

export const readMinutesOf = (post: SitePost) => {
  const words = toPlainText(fieldOf(post, ['body', 'description'])).split(/\s+/).filter(Boolean).length
  return words ? Math.max(1, Math.round(words / 200)) : 0
}

/** Some records are published more than once under different slugs; keep the newest of each title. */
export const uniqueByTitle = (posts: SitePost[]) => {
  const seen = new Set<string>()
  return posts.filter((post) => {
    const key = post.title.trim().toLowerCase()
    if (seen.has(key)) return false
    seen.add(key)
    return true
  })
}

export const newestFirst = (posts: SitePost[]) =>
  [...posts].sort((a, b) => Date.parse(b.publishedAt || b.createdAt || '') - Date.parse(a.publishedAt || a.createdAt || '') || 0)
