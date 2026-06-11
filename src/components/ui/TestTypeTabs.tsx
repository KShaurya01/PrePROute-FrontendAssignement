import clsx from 'clsx'
import type { TestType } from '../../types'

const TABS: { value: TestType; label: string }[] = [
  { value: 'chapterwise', label: 'Chapterwise' },
  { value: 'pyq', label: 'PYQ' },
  { value: 'mock', label: 'Mock Test' },
]

interface TestTypeTabsProps {
  value: TestType
  onChange: (value: TestType) => void
}

export function TestTypeTabs({ value, onChange }: TestTypeTabsProps) {
  return (
    <div className="inline-flex items-center gap-[30px] h-[50px] px-2.5 py-0.5 rounded-xl border-[0.5px] border-border-medium bg-white w-full sm:w-auto">
      {TABS.map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={clsx(
            'h-10 px-[11px] py-[3px] rounded-lg text-sm leading-[1.5] transition-colors whitespace-nowrap',
            value === tab.value
              ? 'bg-brand-semi-white text-brand-logo font-medium'
              : 'text-border-strong font-normal hover:text-text-subtle',
          )}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}
