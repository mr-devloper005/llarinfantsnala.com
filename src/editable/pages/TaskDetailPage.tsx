import { cache } from 'react'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { CalendarDays, Clock, Download, ExternalLink, Globe2, Hourglass, LayoutGrid, Mail, MapPin, Phone, Tag } from 'lucide-react'
import { buildPostMetadata, buildTaskMetadata } from '@/lib/seo'
import { fetchArticleComments, fetchPaginatedTaskPosts, fetchTaskPostBySlug } from '@/lib/task-data'
import type { TaskKey } from '@/lib/site-config'
import type { SitePost } from '@/lib/site-connector'
import { toPlainText } from '@/editable/cards/PostCards'
import { PostCard } from '@/editable/cards/ReferenceCards'
import { categoryOf, fieldOf, imagesOf, publishedOf, readMinutesOf, taskRoute, uniqueByTitle } from '@/editable/cards/post-data'
import { Breadcrumb } from '@/editable/components/Breadcrumb'
import { EditableArticleComments } from '@/editable/components/EditableArticleComments'
import { PostImage } from '@/editable/components/PostImage'
import { PublisherLink } from '@/editable/components/PostMeta'
import { taskNavLabel } from '@/editable/content/task-nav'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { taskThemeStyle } from '@/editable/theme/task-themes'

export const revalidate = 3

type DetailParams = Promise<{ slug?: string; username?: string }>

// Metadata and page body need the same post; share one backend request between them.
const loadPost = cache(async (task: TaskKey, slug: string) => fetchTaskPostBySlug(task, slug))

const slugFrom = async (params: DetailParams) => {
  const resolved = await params
  const raw = resolved.slug || resolved.username || ''
  try {
    return decodeURIComponent(raw)
  } catch {
    return raw
  }
}

export async function generateEditableDetailMetadata(task: TaskKey, params: DetailParams) {
  const post = await loadPost(task, await slugFrom(params))
  return post ? await buildPostMetadata(task, post) : await buildTaskMetadata(task)
}

const RELATED_COUNT = 3

/** Same category first, then the newest of the same task. */
async function fetchRelated(task: TaskKey, post: SitePost) {
  const category = categoryOf(post)?.slug
  const [sameCategory, newest] = await Promise.all([
    category ? fetchPaginatedTaskPosts(task, { limit: 12, category }) : null,
    fetchPaginatedTaskPosts(task, { limit: 12 }),
  ])
  const title = post.title.trim().toLowerCase()
  return uniqueByTitle([...(sameCategory?.posts || []), ...newest.posts])
    .filter((item) => item.slug !== post.slug && item.title.trim().toLowerCase() !== title)
    .slice(0, RELATED_COUNT)
}

export async function EditableTaskDetailRoute({ task, params }: { task: TaskKey; params: DetailParams }) {
  const post = await loadPost(task, await slugFrom(params))
  if (!post) notFound()
  const [related, comments] = await Promise.all([
    fetchRelated(task, post),
    task === 'article' ? fetchArticleComments(post.slug, 50) : [],
  ])
  return <TaskDetailView task={task} post={post} related={related} comments={comments} />
}

const bodyOf = (post: SitePost) => fieldOf(post, ['body', 'description', 'details']) || post.summary || ''

const escapeHtml = (value: string) => value
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;')

const safeUrl = (value: string) => /^https?:\/\//i.test(value) ? value : '#'

const linkifyMarkdown = (value: string) => value
  .replace(/\[([^\]]+)]\((https?:\/\/[^\s)]+)\)/gi, (_match, label, url) => `<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${label}</a>`)

const linkifyText = (value: string) => linkifyMarkdown(value)
  .replace(/(^|[\s(>])((https?:\/\/)[^\s<)]+)/gi, (_match, prefix, url) => `${prefix}<a href="${safeUrl(url)}" target="_blank" rel="nofollow noopener noreferrer">${url}</a>`)

const hardenLinks = (html: string) => html.replace(/<a\s+([^>]*href=["'][^"']+["'][^>]*)>/gi, (_match, attrs) => {
  let next = String(attrs).replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  if (!/\starget=/i.test(next)) next += ' target="_blank"'
  if (!/\srel=/i.test(next)) next += ' rel="nofollow noopener noreferrer"'
  return `<a ${next}>`
})

const sanitizeHtml = (html: string) => hardenLinks(html
  .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
  .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
  .replace(/<(iframe|object|embed)[^>]*>[\s\S]*?<\/\1>/gi, '')
  .replace(/\s+on\w+=("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
  .replace(/(href|src)=(['"])javascript:[\s\S]*?\2/gi, '$1="#"'))

const formatPlainText = (raw: string) => {
  const value = raw.trim()
  if (!value) return ''
  if (/<[a-z][\s\S]*>/i.test(value)) return sanitizeHtml(linkifyMarkdown(value))
  return value
    .split(/\n{2,}/)
    .map((part) => `<p>${linkifyText(escapeHtml(part).replace(/\n/g, '<br />'))}</p>`)
    .join('')
}

/** Turns a stored link into a safe absolute URL; bare domains get https://. */
const externalUrl = (value: string) => {
  if (!value) return ''
  if (/^https?:\/\//i.test(value)) return value
  return /^[\w-]+(\.[\w-]+)+([/?#].*)?$/.test(value) ? `https://${value}` : ''
}

const mapUrl = (post: SitePost) => {
  const lat = fieldOf(post, ['lat', 'latitude'])
  const lng = fieldOf(post, ['lng', 'lon', 'longitude'])
  const query = lat && lng ? `${lat},${lng}` : fieldOf(post, ['address', 'location', 'city'])
  return query ? `https://maps.google.com/maps?q=${encodeURIComponent(query)}&z=14&output=embed` : ''
}

const panel = 'overflow-hidden rounded-[1.5rem] bg-[var(--slot4-surface-bg)] shadow-[var(--slot4-card-shadow)]'
const primaryButton = 'inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[var(--slot4-accent-fill)] px-6 text-sm font-medium text-[var(--slot4-on-accent)] transition-opacity hover:opacity-85'
const outlineButton = 'inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[var(--slot4-accent-fill)] px-6 text-sm font-medium text-[var(--slot4-heading)] transition-opacity hover:opacity-80'

export function TaskDetailView({ task, post, related, comments = [] }: { task: TaskKey; post: SitePost; related: SitePost[]; comments?: Array<{ id: string; name: string; comment: string; createdAt: string }> }) {
  const images = imagesOf(post)
  const category = categoryOf(post)
  const body = bodyOf(post)
  // Some records repeat the full body in `summary`; only show it when it adds something.
  const summary = toPlainText(post.summary)
  const lead = summary && !toPlainText(body).startsWith(summary.slice(0, 80)) ? summary : ''

  return (
    <EditableSiteShell>
      <main style={taskThemeStyle(task)} className="grid gap-x-8 gap-y-12 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] lg:px-9 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div className="min-w-0">
          <Breadcrumb
            items={[
              { label: taskNavLabel[task], href: taskRoute(task) },
              ...(category ? [{ label: category.name, href: `${taskRoute(task)}?category=${category.slug}` }] : []),
              { label: post.title },
            ]}
          />
          <article className="mt-4">
            <PostImage src={images[0]} alt={post.title} eager className="aspect-[16/9.3] w-full rounded-[1.75rem] sm:rounded-[2.25rem]" />
            <h1 className="mt-7 text-balance text-2xl font-medium leading-[1.3] text-[var(--slot4-heading)] sm:text-[1.9rem]">{post.title}</h1>
            <DetailMeta task={task} post={post} />
            {lead ? <p className="mt-5 text-base leading-8 text-[var(--slot4-muted-text)]">{lead}</p> : null}
            {body ? <div className="article-content mt-5 text-[15px] leading-[1.95] sm:text-base sm:leading-[1.9]" dangerouslySetInnerHTML={{ __html: formatPlainText(body) }} /> : null}
          </article>
          <ContactDetails post={post} />
          {task === 'pdf' ? <DocumentPreview post={post} /> : null}
          <Gallery title={post.title} images={images.slice(1, 9)} />
          {task === 'article' ? <EditableArticleComments slug={post.slug} comments={comments} /> : null}
        </div>

        {related.length ? (
          <aside aria-labelledby="related-heading">
            <h2 id="related-heading" className="border-l-[3px] border-[var(--slot4-heading)] pl-3.5 text-[15px] font-medium leading-6">Related Posts:</h2>
            <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-1">
              {related.map((item) => <PostCard key={item.id || item.slug} post={item} task={task} />)}
            </div>
          </aside>
        ) : null}
      </main>
    </EditableSiteShell>
  )
}

function DetailMeta({ task, post }: { task: TaskKey; post: SitePost }) {
  const published = publishedOf(post)
  const minutes = readMinutesOf(post)
  const category = categoryOf(post)
  const item = 'flex items-center gap-2'
  return (
    <div className="mt-4 flex flex-wrap items-center gap-x-9 gap-y-3 text-sm text-[var(--slot4-soft-muted-text)]">
      <PublisherLink post={post} />
      {published ? (
        <>
          <span className={item}><CalendarDays className="h-4 w-4" aria-hidden="true" /><time dateTime={published.iso}>{published.date}</time></span>
          <span className={item} title="UTC"><Clock className="h-4 w-4" aria-hidden="true" />{published.time}</span>
        </>
      ) : null}
      {minutes ? <span className={item}><Hourglass className="h-4 w-4" aria-hidden="true" />{minutes} Min</span> : null}
      {category ? (
        <Link href={`${taskRoute(task)}?category=${category.slug}`} className={`${item} hover:text-[var(--slot4-accent)]`}>
          <LayoutGrid className="h-4 w-4" aria-hidden="true" />{category.name}
        </Link>
      ) : null}
    </div>
  )
}

/** Business and offer facts. Rows with no backend value are left out. */
function ContactDetails({ post }: { post: SitePost }) {
  const phone = fieldOf(post, ['phone', 'telephone', 'mobile'])
  const email = fieldOf(post, ['email'])
  const website = externalUrl(fieldOf(post, ['website', 'link']))
  const facts = [
    { label: 'Address', value: fieldOf(post, ['address', 'location', 'city']), icon: MapPin },
    { label: 'Phone', value: phone, icon: Phone },
    { label: 'Email', value: email, icon: Mail },
    { label: 'Website', value: website.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, ''), icon: Globe2 },
    { label: 'Price', value: fieldOf(post, ['price', 'amount', 'budget']), icon: Tag },
    { label: 'Condition', value: fieldOf(post, ['condition', 'availability']), icon: Tag },
  ].filter((fact) => fact.value)
  if (!facts.length) return null
  const map = mapUrl(post)

  return (
    <section aria-label="Contact details" className={`${panel} mt-9`}>
      <div className="p-6 sm:p-7">
        <dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
          {facts.map(({ label, value, icon: Icon }) => (
            <div key={label} className="min-w-0">
              <dt className="flex items-center gap-2 text-[13px] text-[var(--slot4-soft-muted-text)]"><Icon className="h-4 w-4" aria-hidden="true" />{label}</dt>
              <dd className="mt-1 text-[15px] leading-7 [overflow-wrap:anywhere]">{value}</dd>
            </div>
          ))}
        </dl>
        {website || phone || email ? (
          <div className="mt-6 flex flex-wrap gap-3">
            {website ? <a href={website} target="_blank" rel="noreferrer" className={primaryButton}>Visit website <ExternalLink className="h-4 w-4" aria-hidden="true" /></a> : null}
            {phone ? <a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className={outlineButton}>Call</a> : null}
            {email ? <a href={`mailto:${email}`} className={outlineButton}>Email</a> : null}
          </div>
        ) : null}
      </div>
      {map ? <iframe src={map} title={`Map for ${post.title}`} loading="lazy" className="h-72 w-full border-0" /> : null}
    </section>
  )
}

function DocumentPreview({ post }: { post: SitePost }) {
  const fileUrl = externalUrl(fieldOf(post, ['fileUrl', 'pdfUrl', 'documentUrl', 'url']))
  if (!fileUrl) return null
  return (
    <section aria-label="Document" className={`${panel} mt-9`}>
      <div className="flex flex-wrap items-center justify-between gap-3 p-5 sm:px-6">
        <h2 className="text-base font-medium">Document preview</h2>
        <a href={fileUrl} target="_blank" rel="noreferrer" className={primaryButton}>Open PDF <Download className="h-4 w-4" aria-hidden="true" /></a>
      </div>
      <iframe src={`${fileUrl}#toolbar=0&navpanes=0`} title={post.title} loading="lazy" className="h-[70vh] w-full border-0 bg-[var(--slot4-media-bg)]" />
    </section>
  )
}

function Gallery({ title, images }: { title: string; images: string[] }) {
  if (!images.length) return null
  return (
    <section aria-label="Gallery" className="mt-9 grid grid-cols-2 gap-4 md:grid-cols-4">
      {images.map((src, index) => (
        <a key={src} href={src} target="_blank" rel="noreferrer" className="overflow-hidden rounded-[1.25rem] transition-opacity hover:opacity-85">
          <PostImage src={src} alt={`${title}, image ${index + 2}`} className="aspect-[4/3] w-full" />
        </a>
      ))}
    </section>
  )
}
