import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { pagesContent } from '@/editable/content/pages.content'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function AboutPage() {
  const { description, paragraphs, values } = pagesContent.about
  return (
    <EditableSiteShell>
      <main className="grid gap-10 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:gap-16 lg:px-9 lg:pt-14">
        <div className="max-w-xl">
          <h1 className="text-[1.75rem] font-medium leading-tight text-[var(--slot4-heading)] sm:text-[2.1rem]">About {SITE_CONFIG.name}</h1>
          <p className="mt-5 text-lg leading-8">{description}</p>
          {paragraphs.map((paragraph) => <p key={paragraph} className="mt-4 text-[15px] leading-8 text-[var(--slot4-muted-text)]">{paragraph}</p>)}
        </div>
        <ul className="grid content-start gap-5">
          {values.map((value) => (
            <li key={value.href} className="rounded-[1.5rem] bg-[var(--slot4-surface-bg)] p-6 shadow-[var(--slot4-card-shadow)]">
              <h2 className="text-base font-medium">{value.title}</h2>
              <p className="mt-2 text-sm leading-7 text-[var(--slot4-muted-text)]">{value.description}</p>
              <Link href={value.href} className="mt-3 inline-block text-sm font-medium text-[var(--slot4-accent)] hover:underline">{value.linkLabel}</Link>
            </li>
          ))}
        </ul>
      </main>
    </EditableSiteShell>
  )
}
