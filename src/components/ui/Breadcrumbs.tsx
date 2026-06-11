import { Link } from 'react-router-dom'

interface Crumb {
  label: string
  to?: string
}

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <nav className="flex flex-wrap items-center gap-0 text-base leading-6">
      {items.map((item, i) => (
        <span key={i} className="flex items-center">
          {i > 0 && <span className="mx-2 text-black/60">/</span>}
          {item.to ? (
            <Link to={item.to} className="text-black/60 hover:text-brand-logo transition-colors font-medium">
              {item.label}
            </Link>
          ) : (
            <span className="text-black/60 font-normal">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
