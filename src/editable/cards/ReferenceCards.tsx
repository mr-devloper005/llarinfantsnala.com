import Link from 'next/link'
import type { SitePost } from '@/lib/site-connector'
import type { TaskKey } from '@/lib/site-config'
import { excerptOf, hrefFor, imagesOf } from '@/editable/cards/post-data'
import { PostImage } from '@/editable/components/PostImage'
import { PublishDate, PublisherLink } from '@/editable/components/PostMeta'

type CardProps = { post: SitePost; task: TaskKey; eager?: boolean }

const shell =
  'group relative flex min-w-0 flex-col overflow-hidden rounded-[1.5rem] bg-[var(--slot4-surface-bg)] shadow-[var(--slot4-card-shadow)] transition-shadow duration-300 hover:shadow-[var(--slot4-card-shadow-hover)]'

// The title link stretches over the whole card, so image, title and padding all
// open the post while the publisher link stays separately clickable above it.
const stretched = 'after:absolute after:inset-0 group-hover:text-[var(--slot4-accent)]'

/** Large card: image, title, excerpt, publisher and date. */
export function LeadCard({ post, task, eager }: CardProps) {
  const excerpt = excerptOf(post, 220)
  return (
    <article className={`${shell} h-full`}>
      <div className="relative min-h-[240px] flex-1 overflow-hidden sm:min-h-[340px]">
        <PostImage src={imagesOf(post)[0]} alt={post.title} eager={eager} className="absolute inset-0 h-full w-full" />
      </div>
      <div className="p-5 sm:p-6">
        <h3 className="text-lg font-medium leading-snug sm:text-xl">
          <Link href={hrefFor(post, task)} className={stretched}>{post.title}</Link>
        </h3>
        {excerpt ? <p className="mt-2.5 line-clamp-3 text-sm leading-7 text-[var(--slot4-muted-text)] sm:text-[15px]">{excerpt}</p> : null}
        <div className="mt-4 flex items-center justify-between gap-4 text-[13px] text-[var(--slot4-soft-muted-text)]">
          <PublisherLink post={post} />
          <PublishDate post={post} />
        </div>
      </div>
    </article>
  )
}

/** Compact card used in the mosaic, grids and the related-posts sidebar. */
export function PostCard({ post, task, eager, excerpt = false }: CardProps & { excerpt?: boolean }) {
  const text = excerpt ? excerptOf(post, 130) : ''
  return (
    <article className={shell}>
      <div className="aspect-[16/8.5] w-full overflow-hidden">
        <PostImage src={imagesOf(post)[0]} alt={post.title} eager={eager} className="h-full w-full" />
      </div>
      <div className="flex flex-1 flex-col px-5 pb-4 pt-4">
        <h3 className="line-clamp-2 text-[15px] font-medium leading-[1.5]">
          <Link href={hrefFor(post, task)} className={stretched}>{post.title}</Link>
        </h3>
        {text ? <p className="mt-2 line-clamp-2 text-[13px] leading-6 text-[var(--slot4-muted-text)]">{text}</p> : null}
        <div className="mt-auto flex items-center justify-between gap-3 pt-3 text-xs text-[var(--slot4-soft-muted-text)]">
          <PublisherLink post={post} />
          <PublishDate post={post} />
        </div>
      </div>
    </article>
  )
}
