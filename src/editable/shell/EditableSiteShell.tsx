import type { ReactNode } from 'react'
import { EditableNavbar } from '@/editable/shell/EditableNavbar'
import { EditableFooter } from '@/editable/shell/EditableFooter'
import { EditablePageMotion } from '@/editable/shell/EditablePageMotion'
import { themeInitScript } from '@/editable/shell/theme-init'
import { editableDesignContract as dc } from '@/editable/layouts/design-contract'

const ICON_VERSION = '20261229'

export function EditableSiteShell({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`editable-site-root ${dc.shell.page} lg:p-7 ${className}`}>
      {/* React hoists these into <head>, so every page that uses the shell gets the icons. */}
      <link rel="icon" href={`/favicon.ico?v=${ICON_VERSION}`} sizes="48x48" />
      <link rel="icon" href={`/favicon.svg?v=${ICON_VERSION}`} type="image/svg+xml" sizes="any" />
      <link rel="apple-touch-icon" href={`/apple-icon.png?v=${ICON_VERSION}`} />
      <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      <div className="mx-auto max-w-[1440px] bg-[var(--slot4-frame)] lg:rounded-[3rem] lg:p-6 lg:shadow-[0_18px_50px_rgba(16,40,56,0.12)]">
        <div className="flex min-h-screen flex-col bg-[var(--slot4-page-bg)] lg:min-h-[calc(100vh-6.5rem)] lg:rounded-[2.1rem]">
          <EditableNavbar />
          <EditablePageMotion>{children}</EditablePageMotion>
          <EditableFooter />
        </div>
      </div>
    </div>
  )
}
