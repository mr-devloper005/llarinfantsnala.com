import type { Metadata } from 'next'
import Link from 'next/link'
import { buildPageMetadata } from '@/lib/seo'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { EditableLocalSignupForm } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

export async function generateMetadata(): Promise<Metadata> {
  return buildPageMetadata({ path: '/signup', title: 'Sign up', description: pagesContent.auth.signup.metadataDescription })
}

export default function SignupPage() {
  const copy = pagesContent.auth.signup
  return (
    <EditableSiteShell>
      <main className="mx-auto max-w-md px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-center text-[1.75rem] font-medium text-[var(--slot4-heading)] sm:text-[2.1rem]">{copy.title}</h1>
        <p className="mt-3 text-center text-[15px] leading-7 text-[var(--slot4-muted-text)]">{copy.description}</p>
        <section aria-label={copy.formTitle} className="mt-7 rounded-[1.75rem] bg-[var(--slot4-surface-bg)] p-6 pt-1 shadow-[var(--slot4-card-shadow)] sm:p-8 sm:pt-3">
          <EditableLocalSignupForm />
          <p className="mt-6 text-center text-sm text-[var(--slot4-muted-text)]">
            Already have an account? <Link href="/login" className="font-medium text-[var(--slot4-accent)] hover:underline">{copy.loginCta}</Link>
          </p>
        </section>
      </main>
    </EditableSiteShell>
  )
}
