'use client'

import { FormEvent, useMemo, useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, Lock } from 'lucide-react'
import { SITE_CONFIG, type TaskKey } from '@/lib/site-config'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'
import { useEditableLocalAuthSession } from '@/editable/components/EditableLocalAuthForms'
import { pagesContent } from '@/editable/content/pages.content'

type DraftPost = {
  id: string
  task: TaskKey
  title: string
  category: string
  summary: string
  url: string
  image: string
  body: string
  createdAt: string
}

const STORE_KEY = 'slot4:created-posts'

const fieldClass = 'w-full rounded-2xl border border-[var(--editable-border)] bg-[var(--slot4-page-bg)] px-4 py-3 text-sm placeholder:text-[var(--slot4-soft-muted-text)]'
const buttonClass = 'inline-flex h-11 items-center rounded-full bg-[var(--slot4-accent-fill)] px-7 text-sm font-medium text-[var(--slot4-on-accent)] transition-opacity hover:opacity-85'

const saveDraft = (draft: DraftPost) => {
  try {
    const existing = JSON.parse(window.localStorage.getItem(STORE_KEY) || '[]')
    const list = Array.isArray(existing) ? existing : []
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft, ...list].slice(0, 50)))
  } catch {
    window.localStorage.setItem(STORE_KEY, JSON.stringify([draft]))
  }
}

export default function CreatePage() {
  const { session } = useEditableLocalAuthSession()
  const enabledTasks = useMemo(() => SITE_CONFIG.tasks.filter((task) => task.enabled), [])
  const [task, setTask] = useState<TaskKey>((enabledTasks[0]?.key || 'article') as TaskKey)
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('')
  const [summary, setSummary] = useState('')
  const [url, setUrl] = useState('')
  const [image, setImage] = useState('')
  const [body, setBody] = useState('')
  const [created, setCreated] = useState<DraftPost | null>(null)

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const draft: DraftPost = {
      id: `draft-${Date.now()}`,
      task,
      title: title.trim(),
      category: category.trim() || 'uncategorized',
      summary: summary.trim(),
      url: url.trim(),
      image: image.trim(),
      body: body.trim(),
      createdAt: new Date().toISOString(),
    }
    saveDraft(draft)
    setCreated(draft)
    setTitle('')
    setCategory('')
    setSummary('')
    setUrl('')
    setImage('')
    setBody('')
  }

  if (!session) {
    return (
      <EditableSiteShell>
        <main className="mx-auto max-w-xl px-4 py-16 text-center sm:px-6 sm:py-24">
          <Lock className="mx-auto h-9 w-9 text-[var(--slot4-accent)]" aria-hidden="true" />
          <h1 className="mt-5 text-[1.75rem] font-medium text-[var(--slot4-heading)] sm:text-[2.1rem]">{pagesContent.create.locked.title}</h1>
          <p className="mt-3 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{pagesContent.create.locked.description}</p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link href="/login" className={buttonClass}>Log in</Link>
            <Link href="/signup" className="inline-flex h-11 items-center rounded-full border border-[var(--slot4-accent-fill)] px-7 text-sm font-medium text-[var(--slot4-heading)]">Create an account</Link>
          </div>
        </main>
      </EditableSiteShell>
    )
  }

  return (
    <EditableSiteShell>
      <main className="mx-auto max-w-3xl px-4 pb-14 pt-8 sm:px-6">
        <h1 className="text-[1.75rem] font-medium text-[var(--slot4-heading)] sm:text-[2.1rem]">{pagesContent.create.hero.title}</h1>
        <p className="mt-3 text-[15px] leading-7 text-[var(--slot4-muted-text)]">{pagesContent.create.hero.description}</p>
        <form onSubmit={submit} className="mt-7 grid gap-4 rounded-[1.75rem] bg-[var(--slot4-surface-bg)] p-5 shadow-[var(--slot4-card-shadow)] sm:p-7">
          <select aria-label="Post type" className={fieldClass} value={task} onChange={(event) => setTask(event.target.value as TaskKey)}>
            {enabledTasks.map((item) => <option key={item.key} value={item.key}>{item.label}</option>)}
          </select>
          <input aria-label="Title" className={fieldClass} value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Title" required />
          <div className="grid gap-4 sm:grid-cols-2">
            <input aria-label="Category" className={fieldClass} value={category} onChange={(event) => setCategory(event.target.value)} placeholder="Category" />
            <input aria-label="Website or source URL" type="url" className={fieldClass} value={url} onChange={(event) => setUrl(event.target.value)} placeholder="Website or source URL" />
          </div>
          <input aria-label="Image URL" type="url" className={fieldClass} value={image} onChange={(event) => setImage(event.target.value)} placeholder="Image URL" />
          <textarea aria-label="Short summary" className={`${fieldClass} min-h-24`} value={summary} onChange={(event) => setSummary(event.target.value)} placeholder="Short summary" required />
          <textarea aria-label="Main text" className={`${fieldClass} min-h-48`} value={body} onChange={(event) => setBody(event.target.value)} placeholder="Main text" required />
          {created ? (
            <p role="status" className="flex items-center gap-2 rounded-2xl bg-emerald-100 px-4 py-3 text-sm font-medium text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" /> {pagesContent.create.successTitle}
            </p>
          ) : null}
          <button type="submit" className={`${buttonClass} justify-center`}>{pagesContent.create.submitLabel}</button>
        </form>
      </main>
    </EditableSiteShell>
  )
}
