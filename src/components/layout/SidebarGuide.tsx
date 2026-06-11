import { Link } from 'react-router-dom'
import { BookOpen } from 'lucide-react'

const steps = [
  { label: 'Dashboard', text: 'Manage all tests' },
  { label: 'Test Creation', text: 'Create → Questions → Publish' },
  { label: 'Test Tracking', text: 'Filter live & draft' },
]

export function SidebarGuide() {
  return (
    <div className="w-[208px] mx-auto rounded-lg bg-brand-semi-white border border-border-light p-3">
      <p className="text-xs font-semibold text-brand-logo mb-2">How to use</p>

      <ul className="space-y-1.5 mb-3">
        {steps.map(({ label, text }) => (
          <li key={label} className="text-[11px] leading-[1.45] text-text-subtle">
            <span className="font-medium text-text-medium">{label}:</span> {text}
          </li>
        ))}
      </ul>

      <Link
        to="/guide"
        className="flex items-center gap-1.5 text-[11px] font-medium text-brand-logo hover:underline"
      >
        <BookOpen size={12} />
        Full application guide
      </Link>
    </div>
  )
}
