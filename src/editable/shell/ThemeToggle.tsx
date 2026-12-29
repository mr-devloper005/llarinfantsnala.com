'use client'

import { useSyncExternalStore } from 'react'
import { Moon, Sun } from 'lucide-react'
import { THEME_KEY } from '@/editable/shell/theme-init'

const EVENT = 'site-theme-change'

const metaTag = () => document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')

const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify)
  return () => window.removeEventListener(EVENT, notify)
}

export function ThemeToggle() {
  const dark = useSyncExternalStore(subscribe, () => metaTag()?.content === 'dark', () => false)

  const toggle = () => {
    let meta = metaTag()
    if (!meta) {
      meta = document.createElement('meta')
      meta.name = 'color-scheme'
      document.head.appendChild(meta)
    }
    meta.content = dark ? 'light' : 'dark'
    try {
      window.localStorage.setItem(THEME_KEY, meta.content)
    } catch {
      /* storage unavailable: the choice lasts for this visit */
    }
    window.dispatchEvent(new Event(EVENT))
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      onClick={toggle}
      className="relative h-9 w-[62px] shrink-0 rounded-full bg-[var(--slot4-surface-bg)] shadow-[var(--slot4-card-shadow)]"
    >
      <span
        className={`absolute left-1 top-1 flex h-7 w-7 items-center justify-center rounded-full bg-[var(--slot4-accent-fill)] text-[var(--slot4-on-accent)] transition-transform duration-300 ${dark ? 'translate-x-[26px]' : ''}`}
      >
        {dark ? <Moon className="h-3.5 w-3.5" /> : <Sun className="h-3.5 w-3.5" />}
      </span>
    </button>
  )
}
