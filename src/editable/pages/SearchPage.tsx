import type { Metadata } from 'next'
import Link from 'next/link'
import { Search } from 'lucide-react'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { buildPageMetadata } from '@/lib/seo'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { toPlainText } from '@/editable/cards/PostCards'
import { PostCard } from '@/editable/cards/ReferenceCards'
import { categoryOf, contentOf, newestFirst, publisherOf } from '@/editable/cards/post-data'
import { pagesContent } from '@/editable/content/pages.content'
import { enabledTasks, taskNavLabel } from '@/editable/content/task-nav'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export const revalidate = 3

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({
    path: '/search',
    title: pagesContent.search.metadata.title,
    description: pagesContent.search.metadata.description,
  })
}

type SearchParams = { q?: string; category?: string; task?: string; author?: string }

const MAX_RESULTS = 60
const BROWSE_LIMIT = 24
// The feed API has no text search, so matching runs over the newest posts of each task.
const SCAN_LIMIT = 100
const SCAN_PAGES = 5

const matchesQuery = (post: SitePost, query: string) => {
  const content = contentOf(post)
  const haystack = [
    post.title,
    publisherOf(post),
    categoryOf(post)?.name,
    toPlainText(post.summary),
    toPlainText(content.description),
    toPlainText(content.body),
    ...(Array.isArray(post.tags) ? post.tags : []),
  ].join(' ').toLowerCase()
  return query.split(/\s+/).every((word) => haystack.includes(word))
}

async function findPosts({ query, category, author, task }: { query: string; category: string; author: string; task: string }) {
  const tasks = enabledTasks.filter((item) => !task || item.key === task)
  const scanning = Boolean(query || author)
  const pages = scanning ? Array.from({ length: SCAN_PAGES }, (_, index) => index + 1) : [1]
  const found = await Promise.all(
    tasks.flatMap((item) =>
      pages.map(async (page) => {
        const { posts } = await fetchPaginatedTaskPosts(item.key, {
          page,
          limit: scanning ? SCAN_LIMIT : BROWSE_LIMIT,
          category: category || undefined,
        })
        return posts.map((post) => ({ post, task: item.key as TaskKey }))
      }),
    ),
  )
  const taskOf = new Map(found.flat().map(({ post, task: key }) => [post.id, key]))
  const posts = Array.from(new Map(found.flat().map(({ post }) => [post.id, post])).values()).filter(
    (post) => (!author || publisherOf(post).toLowerCase() === author.toLowerCase()) && (!query || matchesQuery(post, query.toLowerCase())),
  )
  return newestFirst(posts).slice(0, MAX_RESULTS).map((post) => ({ post, task: taskOf.get(post.id) as TaskKey }))
}

const first = (value?: string | string[]) => (Array.isArray(value) ? value[0] : value || '').trim()
const control = 'h-12 w-full min-w-0 rounded-full bg-[var(--slot4-page-bg)] px-5 text-sm'

export default async function SearchPage({ searchParams }: { searchParams?: Promise<SearchParams> }) {
  const params = (await searchParams) || {}
  const query = first(params.q)
  const author = first(params.author)
  const task = first(params.task).toLowerCase()
  const rawCategory = first(params.category)
  const category = rawCategory && rawCategory !== 'all' ? normalizeCategory(rawCategory) : ''
  const categoryName = CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category
  const results = await findPosts({ query, category, author, task })
  const heading = author
    ? `Posts by ${author}`
    : query
      ? `Results for “${query}”`
      : categoryName || pagesContent.search.resultsTitle

  return (
    <EditableSiteShell>
      <main className="px-4 pb-14 pt-8 sm:px-6 lg:px-9">
        <h1 className="text-balance text-[1.75rem] font-medium leading-tight text-[var(--slot4-heading)] sm:text-[2.1rem]">{heading}</h1>
        <form
          key={`${query}|${category}|${task}`}
          action="/search"
          className="mt-6 grid gap-3 rounded-[1.75rem] bg-[var(--slot4-surface-bg)] p-4 shadow-[var(--slot4-card-shadow)] md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)_minmax(0,1fr)_auto]"
        >
          <input name="q" type="search" defaultValue={query} aria-label="Search posts" placeholder={pagesContent.search.hero.placeholder} className={`${control} placeholder:text-[var(--slot4-soft-muted-text)]`} />
          <select name="category" defaultValue={category || 'all'} aria-label="Category" className={control}>
            <option value="all">All categories</option>
            {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
          </select>
          <select name="task" defaultValue={task} aria-label="Content type" className={control}>
            <option value="">All types</option>
            {enabledTasks.map((item) => <option key={item.key} value={item.key}>{taskNavLabel[item.key]}</option>)}
          </select>
          <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-7 text-sm font-medium text-[var(--slot4-on-accent)] transition-opacity hover:opacity-85">
            <Search className="h-4 w-4" aria-hidden="true" /> Search
          </button>
        </form>

        {results.length ? (
          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(({ post, task: key }) => <PostCard key={post.id} post={post} task={key} excerpt />)}
          </div>
        ) : (
          <div className="mt-8 rounded-[1.5rem] bg-[var(--slot4-surface-bg)] px-6 py-16 text-center shadow-[var(--slot4-card-shadow)]">
            <h2 className="text-lg font-medium">No matching posts</h2>
            <p className="mt-2 text-sm text-[var(--slot4-muted-text)]">
              Try a shorter keyword or another category, or <Link href="/search" className="font-medium text-[var(--slot4-accent)] hover:underline">see the latest posts</Link>.
            </p>
          </div>
        )}
      </main>
    </EditableSiteShell>
  )
}
