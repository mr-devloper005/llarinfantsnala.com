import Link from 'next/link'
import { ChevronDown } from 'lucide-react'
import { buildTaskMetadata } from '@/lib/seo'
import { CATEGORY_OPTIONS, normalizeCategory } from '@/lib/categories'
import { fetchPaginatedTaskPosts } from '@/lib/task-data'
import { getTaskConfig, type TaskKey } from '@/lib/site-config'
import type { SiteFeedPagination, SitePost } from '@/lib/site-connector'
import { taskPageMetadata } from '@/config/site.content'
import { PostCard } from '@/editable/cards/ReferenceCards'
import { Breadcrumb } from '@/editable/components/Breadcrumb'
import { taskNavLabel } from '@/editable/content/task-nav'
import { taskPageVoices } from '@/editable/content/task-pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

export const taskMetadata = (task: TaskKey, path: string) =>
  buildTaskMetadata(task, {
    path,
    title: taskPageMetadata[task]?.title,
    description: taskPageMetadata[task]?.description,
  })

function pageHref(basePath: string, category: string, page: number) {
  const params = new URLSearchParams()
  if (category && category !== 'all') params.set('category', category)
  if (page > 1) params.set('page', String(page))
  const query = params.toString()
  return query ? `${basePath}?${query}` : basePath
}

export async function EditableTaskArchiveRoute({
  task,
  searchParams,
  basePath,
}: {
  task: TaskKey
  searchParams?: Promise<{ category?: string; page?: string }>
  basePath?: string
}) {
  const resolved = (await searchParams) || {}
  const page = Math.max(1, Math.floor(Number(resolved.page) || 1))
  const category = resolved.category ? normalizeCategory(resolved.category) : 'all'
  const taskConfig = getTaskConfig(task)
  const { posts, pagination } = await fetchPaginatedTaskPosts(task, { page, limit: 24, category })
  return <TaskArchiveView task={task} posts={posts} pagination={pagination} category={category} basePath={basePath || taskConfig?.route || `/${task}`} />
}

const pagerClass = 'inline-flex h-11 items-center rounded-full bg-[var(--slot4-surface-bg)] px-6 font-medium shadow-[var(--slot4-card-shadow)] transition-colors hover:text-[var(--slot4-accent)]'

export function TaskArchiveView({ task, posts, pagination, category, basePath }: { task: TaskKey; posts: SitePost[]; pagination: SiteFeedPagination; category: string; basePath: string }) {
  const taskConfig = getTaskConfig(task)
  const voice = taskPageVoices[task]
  const page = pagination.page || 1
  const label = taskConfig?.label || task
  const categoryName = category === 'all' ? '' : CATEGORY_OPTIONS.find((item) => item.slug === category)?.name || category

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="px-4 pb-14 pt-8 sm:px-6 lg:px-9">
        <Breadcrumb items={[{ label: 'Home', href: '/' }, { label: taskNavLabel[task], href: categoryName ? basePath : undefined }, ...(categoryName ? [{ label: categoryName }] : [])]} />
        <header className="mt-5 flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h1 className="text-balance text-[1.75rem] font-medium leading-tight text-[var(--slot4-heading)] sm:text-[2.1rem]">{voice?.headline || label}</h1>
            <p className="mt-3 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{voice?.description}</p>
          </div>
          <form action={basePath} className="flex shrink-0 items-center gap-3">
            <div className="relative min-w-0 flex-1 sm:flex-none">
              <select
                key={category}
                name="category"
                defaultValue={category}
                aria-label={voice?.filterLabel || 'Filter category'}
                className="h-11 w-full appearance-none rounded-full bg-[var(--slot4-surface-bg)] pl-5 pr-11 text-sm shadow-[var(--slot4-card-shadow)]"
              >
                <option value="all">All categories</option>
                {CATEGORY_OPTIONS.map((item) => <option key={item.slug} value={item.slug}>{item.name}</option>)}
              </select>
              <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--slot4-soft-muted-text)]" />
            </div>
            <button type="submit" className="h-11 rounded-full bg-[var(--slot4-accent-fill)] px-6 text-sm font-medium text-[var(--slot4-on-accent)] transition-opacity hover:opacity-85">Apply</button>
          </form>
        </header>

        {posts.length ? (
          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {posts.map((post, index) => <PostCard key={post.id || post.slug} post={post} task={task} excerpt eager={index < 3} />)}
          </div>
        ) : (
          <div className="mt-9 rounded-[1.5rem] bg-[var(--slot4-surface-bg)] px-6 py-16 text-center shadow-[var(--slot4-card-shadow)]">
            <h2 className="text-lg font-medium">{categoryName ? `Nothing in ${categoryName} yet` : 'Nothing published here yet'}</h2>
            <p className="mt-2 text-sm text-[var(--slot4-muted-text)]">
              {categoryName || page > 1 ? <Link href={basePath} className="font-medium text-[var(--slot4-accent)] hover:underline">See all {taskNavLabel[task]}</Link> : 'New posts appear here as soon as they are published.'}
            </p>
          </div>
        )}

        {pagination.hasPrevPage || (posts.length && pagination.hasNextPage) ? (
          <nav aria-label="Pages" className="mt-11 flex items-center justify-center gap-5 text-sm">
            {pagination.hasPrevPage ? <Link href={pageHref(basePath, category, page - 1)} rel="prev" className={pagerClass}>Previous</Link> : null}
            <span className="text-[var(--slot4-muted-text)]">Page {page}</span>
            {pagination.hasNextPage ? <Link href={pageHref(basePath, category, page + 1)} rel="next" className={pagerClass}>Next</Link> : null}
          </nav>
        ) : null}
      </main>
    </EditableSiteShell>
  )
}
