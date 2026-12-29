import type { Metadata } from 'next'
import { SchemaJsonLd } from '@/components/seo/schema-jsonld'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { buildPageMetadata } from '@/lib/seo'
import { fetchPaginatedTaskPosts, getPostTaskKey, type HomeTimeSection } from '@/lib/task-data'
import { pagesContent } from '@/editable/content/pages.content'
import type { SitePost } from '@/lib/site-connector'
import {
  EditableHomeHero,
  EditableMagazineSplit,
  EditableTimeCollections,
  MOSAIC_SIZE,
} from '@/editable/sections/HomeSections'
import { newestFirst, uniqueByTitle } from '@/editable/cards/post-data'
import { enabledTasks } from '@/editable/content/task-nav'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { Ads } from '@/lib/ads'

export const revalidate = 300

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/',
    title: pagesContent.home.metadata.title,
    description: pagesContent.home.metadata.description,
    openGraphTitle: pagesContent.home.metadata.openGraphTitle,
    openGraphDescription: pagesContent.home.metadata.openGraphDescription,
    image: SITE_CONFIG.defaultOgImage,
    keywords: [...pagesContent.home.metadata.keywords],
  })
}

/** Takes the newest remaining post from each feed in turn until the mosaic is full. */
function pickMosaic(feeds: SitePost[][], size: number) {
  const picked: SitePost[] = []
  for (let row = 0; picked.length < size && feeds.some((posts) => posts[row]); row += 1) {
    for (const posts of feeds) if (posts[row] && picked.length < size) picked.push(posts[row])
  }
  return newestFirst(uniqueByTitle(picked))
}

const POSTS_PER_SECTION = 8

export default async function HomePage() {
  // One feed request per enabled task, so a busy task never crowds out a quiet one.
  const feeds = await Promise.all(
    enabledTasks.map(async (task) => ({ task, posts: (await fetchPaginatedTaskPosts(task.key, { limit: 24 })).posts })),
  )
  const latest = uniqueByTitle(newestFirst(feeds.flatMap(({ posts }) => posts)))
  // The mosaic mixes tasks: lead with the newest post, then alternate through each task's newest.
  const mosaic = pickMosaic(feeds.map(({ posts }) => uniqueByTitle(posts)), MOSAIC_SIZE)
  const shown = new Set(mosaic.map((post) => post.title.trim().toLowerCase()))
  const timeSections: HomeTimeSection[] = feeds.map(({ task }) => ({
    key: task.key,
    title: task.key === 'pdf' ? 'PDF Library' : `${task.label}s`,
    eyebrow: '',
    description: task.description,
    task: task.key,
    posts: latest
      .filter((post) => (getPostTaskKey(post) || task.key) === task.key && !shown.has(post.title.trim().toLowerCase()))
      .slice(0, POSTS_PER_SECTION),
    href: task.route,
  }))
  const primaryTask = (enabledTasks[0]?.key || 'article') as TaskKey
  const sectionProps = { primaryTask, primaryRoute: '/search', posts: mosaic, timeSections }
  const baseUrl = SITE_CONFIG.baseUrl.replace(/\/$/, '')

  return (
    <EditableSiteShell>
      <main>
        <SchemaJsonLd
          data={{
            '@context': 'https://schema.org',
            '@type': 'WebSite',
            name: SITE_CONFIG.name,
            url: baseUrl,
            potentialAction: {
              '@type': 'SearchAction',
              target: `${baseUrl}/search?q={search_term_string}`,
              'query-input': 'required name=search_term_string',
            },
          }}
        />

        <EditableHomeHero {...sectionProps} />

        <div className="mx-auto max-w-[1280px] px-4 empty:hidden">
          <Ads slot="header" showLabel eager className="mx-auto mb-10 w-full" />
        </div>

        <EditableMagazineSplit {...sectionProps} />
        <EditableTimeCollections {...sectionProps} />

        <div className="mx-auto max-w-[1280px] px-4 empty:hidden">
          <Ads slot="sidebar" showLabel className="mx-auto mb-10 w-full" />
        </div>
      </main>
    </EditableSiteShell>
  )
}
