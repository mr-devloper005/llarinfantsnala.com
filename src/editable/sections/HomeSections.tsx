import Link from 'next/link'
import type { SitePost } from '@/lib/site-connector'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import type { HomeTimeSection } from '@/lib/task-data'
import { LeadCard, PostCard } from '@/editable/cards/ReferenceCards'
import { asText, categoryOf, contentOf, publisherHref, publisherOf } from '@/editable/cards/post-data'
import { BrandMark } from '@/editable/components/BrandMark'
import { PostImage } from '@/editable/components/PostImage'
import { PublisherAvatar, SectionHeading } from '@/editable/components/PostMeta'
import { pagesContent } from '@/editable/content/pages.content'
import { enabledTasks, taskNavLabel } from '@/editable/content/task-nav'

export type HomeSectionProps = {
  primaryTask: TaskKey
  primaryRoute: string
  /** Newest posts across every enabled task. */
  posts: SitePost[]
  /** One entry per enabled task, already without the posts shown in the mosaic. */
  timeSections: HomeTimeSection[]
}

export const MOSAIC_SIZE = 5

const wrap = 'px-4 sm:px-6 lg:px-9'

function BrandRing() {
  const text = `${SITE_CONFIG.name} · `.toUpperCase()
  const repeat = Math.max(1, Math.round(44 / text.length))
  return (
    <div className="relative mx-auto aspect-square w-[250px] sm:w-[320px] lg:w-[360px]">
      <svg viewBox="0 0 200 200" className="brand-ring absolute inset-0 h-full w-full" aria-hidden="true">
        <defs>
          <path id="brand-ring-path" d="M100 100m-84 0a84 84 0 1 1 168 0a84 84 0 1 1-168 0" />
        </defs>
        <text className="fill-current text-[11px] font-medium">
          <textPath href="#brand-ring-path" textLength="522" lengthAdjust="spacing">{text.repeat(repeat)}</textPath>
        </text>
      </svg>
      <BrandMark className="absolute inset-[21%] h-[58%] w-[58%] drop-shadow-[0_18px_28px_rgba(0,59,92,0.28)]" />
    </div>
  )
}

export function EditableHomeHero(_props: HomeSectionProps) {
  const { title, description } = pagesContent.home.hero
  const [before, highlight, after] = title
  return (
    <section className={`${wrap} grid items-center gap-10 py-12 lg:grid-cols-[1.15fr_1fr] lg:py-16`}>
      <div className="max-w-xl">
        <h1 className="text-balance text-[2rem] font-medium leading-[1.25] sm:text-[2.6rem]">
          {before} <span className="text-[var(--slot4-accent)]">{highlight}</span> {after}
        </h1>
        <p className="mt-5 max-w-lg text-[15px] leading-7 text-[var(--slot4-muted-text)]">{description}</p>
        <div className="mt-7 flex flex-wrap gap-4">
          {enabledTasks.slice(0, 2).map((task, index, list) => (
            <Link
              key={task.key}
              href={task.route}
              className={`inline-flex h-11 min-w-32 items-center justify-center rounded-full border border-[var(--slot4-accent-fill)] px-7 text-sm font-medium transition-opacity hover:opacity-85 ${
                index === list.length - 1 ? 'bg-[var(--slot4-accent-fill)] text-[var(--slot4-on-accent)]' : 'text-[var(--slot4-heading)]'
              }`}
            >
              {taskNavLabel[task.key]}
            </Link>
          ))}
        </div>
      </div>
      <BrandRing />
    </section>
  )
}

/** "Top Posts": one large card beside a two-by-two block of small ones. */
export function EditableMagazineSplit({ primaryTask, primaryRoute, posts }: HomeSectionProps) {
  const [lead, ...rest] = posts.slice(0, MOSAIC_SIZE)
  if (!lead) {
    return (
      <section className={`${wrap} pb-14`}>
        <SectionHeading title="Top Posts" />
        <div className="rounded-[1.5rem] bg-[var(--slot4-surface-bg)] px-6 py-14 text-center shadow-[var(--slot4-card-shadow)]">
          <h3 className="text-lg font-medium">No posts published yet</h3>
          <p className="mt-2 text-sm text-[var(--slot4-muted-text)]">New listings and documents appear here as soon as they are published.</p>
        </div>
      </section>
    )
  }
  return (
    <section className={`${wrap} pb-14`}>
      <SectionHeading title="Top Posts" href={primaryRoute} linkLabel="More Posts" />
      <div className={`grid gap-5 ${rest.length ? 'lg:grid-cols-2' : ''}`}>
        <LeadCard post={lead} task={primaryTask} eager />
        {rest.length ? (
          <div className="grid gap-5 sm:grid-cols-2">
            {rest.map((post) => <PostCard key={post.id} post={post} task={primaryTask} eager />)}
          </div>
        ) : null}
      </div>
    </section>
  )
}

/** A grid per task, then the topics and publishers found in the same posts. */
export function EditableTimeCollections({ posts, timeSections }: HomeSectionProps) {
  const everything = [...posts, ...timeSections.flatMap((section) => section.posts)]
  const topics = Array.from(
    new Map(everything.flatMap((post) => { const topic = categoryOf(post); return topic ? [[topic.slug, topic.name] as const] : [] })),
  )
  const publishers = Array.from(
    everything.reduce((map, post) => {
      const name = publisherOf(post)
      if (name && !map.get(name)) map.set(name, asText(contentOf(post).logo))
      return map
    }, new Map<string, string>()),
  ).slice(0, 5)

  return (
    <>
      {timeSections.map((section) =>
        section.posts.length ? (
          <section key={section.key} className={`${wrap} pb-14`}>
            <SectionHeading title={section.title} href={section.href} linkLabel={`More ${taskNavLabel[section.task]}`} />
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {section.posts.map((post) => <PostCard key={post.id} post={post} task={section.task} />)}
            </div>
          </section>
        ) : null,
      )}

      {topics.length ? (
        <section className={`${wrap} pb-14`}>
          <SectionHeading title="Categories" />
          <ul className="flex flex-wrap gap-3">
            {topics.map(([slug, name]) => (
              <li key={slug}>
                <Link href={`/search?category=${slug}`} className="inline-flex h-11 items-center rounded-full bg-[var(--slot4-surface-bg)] px-5 text-sm font-medium shadow-[var(--slot4-card-shadow)] transition-colors hover:bg-[var(--slot4-accent-soft)] hover:text-[var(--slot4-heading)]">
                  {name}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {publishers.length ? (
        <section className={`${wrap} pb-14`}>
          <SectionHeading title="Top Publishers" href="/search" linkLabel="All Posts" />
          <ul className="grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
            {publishers.map(([name, logo]) => (
              <li key={name}>
                <Link href={publisherHref(name)} className="group flex h-full flex-col items-center rounded-[1.5rem] bg-[var(--slot4-surface-bg)] px-4 py-6 text-center shadow-[var(--slot4-card-shadow)] transition-shadow hover:shadow-[var(--slot4-card-shadow-hover)]">
                  {logo ? (
                    <PostImage src={logo} alt="" className="h-20 w-20 rounded-full bg-white ring-1 ring-[var(--editable-border)]" />
                  ) : (
                    <PublisherAvatar name={name} className="h-20 w-20 text-2xl" />
                  )}
                  <span className="mt-4 line-clamp-2 text-sm font-medium leading-6 text-[var(--slot4-heading)] group-hover:underline">{name}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  )
}
