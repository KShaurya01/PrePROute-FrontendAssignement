import type { ReactNode } from 'react'
import { Breadcrumbs } from '../ui/Breadcrumbs'

interface Crumb {
  label: string
  to?: string
}

interface PageSectionProps {
  breadcrumbs: Crumb[]
  actions?: ReactNode
}

export function PageSection({ breadcrumbs, actions }: PageSectionProps) {
  return (
    <div className="section-frame min-h-[72px] h-[72px] flex items-center justify-between px-5 shrink-0 border-b border-border-light">
      <Breadcrumbs items={breadcrumbs} />
      {actions && <div className="flex items-center gap-3 shrink-0">{actions}</div>}
    </div>
  )
}

export function PageContent({ children, className = '' }: { children: ReactNode; className?: string }) {
  return (
    <div className={`page-content px-5 py-5 flex flex-col gap-5 ${className}`}>
      {children}
    </div>
  )
}
