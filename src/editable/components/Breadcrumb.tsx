import Link from 'next/link'

export function Breadcrumb({ items }: { items: Array<{ label: string; href?: string }> }) {
  return (
    <nav aria-label="Breadcrumb">
      <ol className="flex flex-wrap items-center gap-x-1.5 text-sm leading-6 text-[var(--slot4-muted-text)] sm:text-[15px]">
        {items.map((item, index) => (
          <li key={`${item.label}-${index}`} className="flex min-w-0 items-center gap-1.5">
            {index ? <span aria-hidden="true">/</span> : null}
            {item.href ? (
              <Link href={item.href} className="hover:text-[var(--slot4-accent)]">{item.label}</Link>
            ) : (
              <span aria-current="page" className="font-medium text-[var(--slot4-page-text)]">{item.label}</span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  )
}
