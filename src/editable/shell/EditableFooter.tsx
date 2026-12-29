'use client'

import Link from 'next/link'
import { SITE_CONFIG } from '@/lib/site-config'
import { enabledTasks, taskNavLabel } from '@/editable/content/task-nav'
import { BrandMark } from '@/editable/components/BrandMark'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'

const footerLinks = [
  { label: 'Home', href: '/' },
  ...enabledTasks.map((task) => ({ label: taskNavLabel[task.key], href: task.route })),
  { label: 'Search', href: '/search' },
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
  { label: 'Create', href: '/create' },
]

const linkClass = 'transition-colors hover:text-[var(--slot4-accent)]'

export function EditableFooter() {
  const { session, logout } = useEditableLocalAuthSession()

  return (
    <footer className="mx-4 border-t border-[var(--editable-border)] py-7 text-sm text-[var(--slot4-muted-text)] sm:mx-6 lg:mx-9">
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
        <Link href="/" className="flex items-center gap-2.5 font-medium text-[var(--slot4-heading)]">
          <BrandMark className="h-7 w-7" /> {SITE_CONFIG.name}
        </Link>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-3">
          {footerLinks.map((link) => (
            <Link key={link.href} href={link.href} className={linkClass}>{link.label}</Link>
          ))}
          {session ? (
            <button type="button" onClick={logout} className={linkClass}>Log out</button>
          ) : (
            <Link href="/login" className={linkClass}>Log in</Link>
          )}
        </nav>
        <p>© {new Date().getFullYear()} {SITE_CONFIG.name}</p>
      </div>
    </footer>
  )
}
