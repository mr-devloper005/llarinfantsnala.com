import { pagesContent } from '@/editable/content/pages.content'
import { EditableContactLeadForm } from '@/editable/components/EditableContactLeadForm'
import { EditableSiteShell } from '@/editable/shell/EditableSiteShell'

export default function ContactPage() {
  const { title, description, formTitle } = pagesContent.contact
  return (
    <EditableSiteShell>
      <main className="grid gap-8 px-4 pb-14 pt-8 sm:px-6 lg:grid-cols-[1fr_1.4fr] lg:gap-16 lg:px-9 lg:pt-14">
        <div>
          <h1 className="text-[1.75rem] font-medium leading-tight text-[var(--slot4-heading)] sm:text-[2.1rem]">{title}</h1>
          <p className="mt-4 max-w-md text-[15px] leading-8 text-[var(--slot4-muted-text)]">{description}</p>
        </div>
        <section aria-label={formTitle} className="rounded-[1.75rem] bg-[var(--slot4-surface-bg)] p-5 shadow-[var(--slot4-card-shadow)] sm:p-8">
          <h2 className="text-lg font-medium">{formTitle}</h2>
          <EditableContactLeadForm />
        </section>
      </main>
    </EditableSiteShell>
  )
}
