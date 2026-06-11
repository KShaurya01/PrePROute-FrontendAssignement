import type { ReactNode } from 'react'
import { BookOpen } from 'lucide-react'
import type { Test, TestType } from '../../types'
import { MARKS_ICON, QUIZ_ICON, TIMER_ICON } from '../../assets/images'
import { capitalize } from '../../utils/format'

interface TestSummaryCardProps {
  test: Test
  onEdit?: () => void
  variant?: 'default' | 'preview'
}

const TYPE_LABELS: Record<TestType, string> = {
  chapterwise: 'Chapter Wise',
  pyq: 'PYQ',
  mock: 'Mock Test',
  practice: 'Practice',
}

function TopicPill({ children }: { children: string }) {
  return (
    <span className="inline-flex h-6 items-center px-2.5 rounded-lg border-[0.5px] border-[#e9b406] bg-[#fffbeb] text-sm text-[#92400e]">
      {children}
    </span>
  )
}

function DifficultyBadge({ difficulty }: { difficulty: string }) {
  const colors: Record<string, string> = {
    easy: 'bg-[#2ab7a9] text-white',
    medium: 'bg-[#f59e0b] text-white',
    hard: 'bg-[#ef4444] text-white',
  }
  return (
    <span
      className={`inline-flex h-6 items-center px-2.5 rounded-lg text-sm font-normal ${colors[difficulty] || colors.easy}`}
    >
      {capitalize(difficulty)}
    </span>
  )
}

function MetaRow({
  label,
  children,
}: {
  label: string
  children: ReactNode
}) {
  return (
    <div className="grid grid-cols-[88px_12px_1fr] items-start gap-x-0 text-sm">
      <span className="text-xs text-text-subtle leading-6">{label}</span>
      <span className="text-xs text-text-subtle leading-6">:</span>
      <div className="min-w-0">{children}</div>
    </div>
  )
}

function StatsPill({ test }: { test: Test }) {
  return (
    <div className="flex items-center gap-[5px] border border-border-light rounded-lg h-8 px-1.5 shrink-0">
      <div className="flex items-center gap-1.5 px-1 h-full">
        <img src={TIMER_ICON} alt="" className="w-4 h-4 object-contain" />
        <span className="text-sm text-text-medium whitespace-nowrap">{test.total_time} Min</span>
      </div>
      <span className="text-border-light">|</span>
      <div className="flex items-center gap-1.5 px-1 h-full">
        <img src={QUIZ_ICON} alt="" className="w-5 h-5 object-contain" />
        <span className="text-sm text-text-medium whitespace-nowrap">{test.total_questions} Q&apos;s</span>
      </div>
      <span className="text-border-light">|</span>
      <div className="flex items-center gap-1.5 px-1 h-full">
        <img src={MARKS_ICON} alt="" className="w-5 h-5 object-contain" />
        <span className="text-sm text-text-medium whitespace-nowrap">{test.total_marks} Marks</span>
      </div>
    </div>
  )
}

export function TestSummaryCard({ test, onEdit, variant = 'default' }: TestSummaryCardProps) {
  if (variant === 'preview') {
    return (
      <div className="form-card p-5 relative min-h-[230px] flex flex-col justify-between">
        {onEdit && (
          <button
            type="button"
            onClick={onEdit}
            className="absolute top-5 right-5 w-5 h-5 text-brand-logo hover:opacity-70"
            aria-label="Edit test"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
            </svg>
          </button>
        )}

        <div className="flex flex-col gap-5 pr-8">
          <span className="inline-flex h-6 w-fit items-center px-2.5 rounded-lg bg-[#384ec7] text-sm text-white">
            {TYPE_LABELS[test.type]}
          </span>

          <div className="flex flex-wrap items-center gap-2.5">
            <BookOpen size={18} className="text-text-subtle shrink-0" />
            <h2 className="text-base font-bold text-black leading-6">{test.name}</h2>
            <DifficultyBadge difficulty={test.difficulty} />
          </div>

          <div className="flex flex-col gap-3 max-w-xl">
            <MetaRow label="Subject">
              <span className="text-base font-medium text-[#6b7280] leading-6">{test.subject}</span>
            </MetaRow>

            {test.topics && test.topics.length > 0 && (
              <MetaRow label="Topic">
                <div className="flex flex-wrap gap-1.5">
                  {test.topics.map((t) => (
                    <TopicPill key={t}>{t}</TopicPill>
                  ))}
                </div>
              </MetaRow>
            )}

            {test.sub_topics && test.sub_topics.length > 0 && (
              <MetaRow label="Sub Topic">
                <div className="flex flex-wrap gap-1.5">
                  {test.sub_topics.map((st) => (
                    <TopicPill key={st}>{st}</TopicPill>
                  ))}
                </div>
              </MetaRow>
            )}
          </div>
        </div>

        <div className="flex justify-end mt-6">
          <StatsPill test={test} />
        </div>
      </div>
    )
  }

  return (
    <div className="form-card p-5 relative">
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="absolute top-5 right-5 w-5 h-5 text-text-subtle hover:text-text-medium"
          aria-label="Edit test"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
      )}

      <div className="flex flex-col gap-5 pr-8">
        <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2.5 min-w-0">
            <h2 className="text-base font-bold text-black leading-6">{test.name}</h2>
            <DifficultyBadge difficulty={test.difficulty} />
          </div>
          <StatsPill test={test} />
        </div>

        <div className="flex flex-col gap-3 max-w-xl">
          <MetaRow label="Subject">
            <span className="text-base font-medium text-[#6b7280] leading-6">{test.subject}</span>
          </MetaRow>

          {test.topics && test.topics.length > 0 && (
            <MetaRow label="Topic">
              <div className="flex flex-wrap gap-1.5">
                {test.topics.map((t) => (
                  <TopicPill key={t}>{t}</TopicPill>
                ))}
              </div>
            </MetaRow>
          )}

          {test.sub_topics && test.sub_topics.length > 0 && (
            <MetaRow label="Sub Topic">
              <div className="flex flex-wrap gap-1.5">
                {test.sub_topics.map((st) => (
                  <TopicPill key={st}>{st}</TopicPill>
                ))}
              </div>
            </MetaRow>
          )}
        </div>
      </div>
    </div>
  )
}
