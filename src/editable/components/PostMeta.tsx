import Link from 'next/link'
import { CalendarDays } from 'lucide-react'
import type { SitePost } from '@/lib/site-connector'
import { publishedOf, publisherHref, publisherOf } from '@/editable/cards/post-data'

const AVATAR_COLORS = ['#00506f', '#7a4a12', '#5b3f8c', '#1f6b4a', '#8a2f4a', '#38508f']

export function PublisherAvatar({ name, className = 'h-6 w-6 text-[11px]' }: { name: string; className?: string }) {
  const seed = Array.from(name).reduce((sum, char) => sum + char.charCodeAt(0), 0)
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: AVATAR_COLORS[seed % AVATAR_COLORS.length] }}
      className={`flex shrink-0 items-center justify-center rounded-full font-medium uppercase text-white ${className}`}
    >
      {Array.from(name)[0]}
    </span>
  )
}

export function PublisherLink({ post }: { post: SitePost }) {
  const name = publisherOf(post)
  if (!name) return null
  return (
    <Link href={publisherHref(name)} className="relative z-10 flex min-w-0 items-center gap-2.5 hover:text-[var(--slot4-accent)]">
      <PublisherAvatar name={name} />
      <span className="truncate">{name}</span>
    </Link>
  )
}

export function PublishDate({ post }: { post: SitePost }) {
  const published = publishedOf(post)
  if (!published) return null
  return (
    <span className="flex shrink-0 items-center gap-1.5 whitespace-nowrap">
      <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
      <time dateTime={published.iso}>{published.date}</time>
    </span>
  )
}

export function SectionHeading({ title, href, linkLabel }: { title: string; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-5 flex items-center justify-between gap-4">
      <h2 className="border-l-[3px] border-[var(--slot4-heading)] pl-3.5 text-base font-medium leading-6 sm:text-lg">{title}</h2>
      {href && linkLabel ? (
        <Link href={href} className="shrink-0 text-sm font-medium text-[var(--slot4-heading)] hover:underline">
          {linkLabel} <span aria-hidden="true">›</span>
        </Link>
      ) : null}
    </div>
  )
}
