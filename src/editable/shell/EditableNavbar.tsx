'use client'

import { useState } from 'react'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, Search, X } from 'lucide-react'
import { SITE_CONFIG } from '@/lib/site-config'
import { enabledTasks, taskNavLabel } from '@/editable/content/task-nav'
import { BrandMark } from '@/editable/components/BrandMark'
import { ThemeToggle } from '@/editable/shell/ThemeToggle'

const navLinks = [
  { label: 'Home', href: '/' },
  ...enabledTasks.map((task) => ({ label: taskNavLabel[task.key], href: task.route })),
  { label: 'About', href: '/about' },
  { label: 'Contact', href: '/contact' },
]

function SearchForm({ className }: { className: string }) {
  return (
    <form action="/search" role="search" className={`flex h-10 items-center gap-2.5 rounded-full bg-[var(--slot4-surface-bg)] px-4 shadow-[var(--slot4-card-shadow)] ${className}`}>
      <button type="submit" aria-label="Search" className="shrink-0 text-[var(--slot4-soft-muted-text)] hover:text-[var(--slot4-accent)]">
        <Search className="h-4 w-4" />
      </button>
      <input
        name="q"
        type="search"
        aria-label="Search posts"
        placeholder="Search"
        className="w-full min-w-0 bg-transparent text-sm outline-none focus-visible:!outline-none placeholder:text-[var(--slot4-soft-muted-text)]"
      />
    </form>
  )
}

export function EditableNavbar() {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`))

  return (
    <header className="px-4 pt-4 sm:px-6 lg:px-9 lg:pt-5">
      <div className="flex min-h-12 items-center gap-4">
        <Link href="/" className="flex min-w-0 items-center gap-2.5 lg:mr-6">
          <BrandMark className="h-9 w-9 shrink-0" />
          <span className="truncate text-base font-medium text-[var(--slot4-heading)]">{SITE_CONFIG.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-9 lg:flex">
          {navLinks.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive(item.href) ? 'page' : undefined}
              className={`text-[15px] font-medium transition-colors hover:text-[var(--slot4-accent)] ${isActive(item.href) ? 'text-[var(--slot4-accent)]' : ''}`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-3 lg:gap-5">
          <SearchForm className="hidden w-48 md:flex" />
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--slot4-surface-bg)] shadow-[var(--slot4-card-shadow)] lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open ? (
        <div id="mobile-menu" className="mt-4 rounded-[1.5rem] bg-[var(--slot4-surface-bg)] p-3 shadow-[var(--slot4-card-shadow)] lg:hidden">
          <SearchForm className="mb-2 !bg-[var(--slot4-page-bg)] !shadow-none md:hidden" />
          <nav aria-label="Mobile" className="grid">
            {navLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                aria-current={isActive(item.href) ? 'page' : undefined}
                className={`rounded-2xl px-4 py-3 text-[15px] font-medium ${isActive(item.href) ? 'bg-[var(--slot4-accent-soft)] text-[var(--slot4-heading)]' : ''}`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  )
}
