/* The site mark: a faceted gem with an "L" cut into it. public/favicon.svg uses the same geometry. */
export function BrandMark({ className = 'h-9 w-9' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path d="M32 2 58 17 32 32Z" fill="#2fb4d6" />
      <path d="M32 2 6 17 32 32Z" fill="#1591b8" />
      <path d="M58 17V47L32 32Z" fill="#0b7ba1" />
      <path d="M6 17V47L32 32Z" fill="#0a6488" />
      <path d="M58 47 32 62V32Z" fill="#00506f" />
      <path d="M6 47 32 62V32Z" fill="#003b5c" />
      <path d="M23 16h8v24h13v8H23Z" fill="#fff" />
    </svg>
  )
}
