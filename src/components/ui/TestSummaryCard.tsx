import type { Test } from '../../types'
import { MARKS_ICON, QUIZ_ICON, TIMER_ICON } from '../../assets/images'
import { capitalize } from '../../utils/format'

interface TestSummaryCardProps {
  test: Test
  onEdit?: () => void
}

function TopicPill({ children }: { children: string }) {
  return (
    <span className="inline-flex h-6 items-center px-2.5 rounded-lg border-[0.5px] border-[#e9b406] text-sm text-[#ffc82c]">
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

export function TestSummaryCard({ test, onEdit }: TestSummaryCardProps) {
  return (
    <div className="form-card p-5 min-h-[230px] relative flex flex-col justify-between">
      {onEdit && (
        <button
          type="button"
          onClick={onEdit}
          className="absolute top-5 right-5 w-5 h-5 text-text-subtle hover:opacity-70"
          aria-label="Edit test"
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
            <path d="M12 20h9M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z" />
          </svg>
        </button>
      )}

      <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-5 pr-8">
        <div className="flex flex-col gap-5 min-w-0">
          <div className="flex flex-wrap items-end gap-2.5">
            <span className="text-base font-bold text-black leading-6">{test.name}</span>
            <DifficultyBadge difficulty={test.difficulty} />
          </div>

          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-[5px] text-xs text-text-subtle">
              <span className="w-[100px]">Subject</span>
              <span>:</span>
              <span className="text-base font-medium text-[#6b7280]">{test.subject}</span>
            </div>

            {test.topics && test.topics.length > 0 && (
              <div className="flex items-start gap-[5px]">
                <span className="text-xs text-text-subtle w-[100px] pt-1">Topic</span>
                <span className="text-xs text-text-subtle pt-1">:</span>
                <div className="flex flex-wrap gap-1.5">
                  {test.topics.map((t) => (
                    <TopicPill key={t}>{t}</TopicPill>
                  ))}
                </div>
              </div>
            )}

            {test.sub_topics && test.sub_topics.length > 0 && (
              <div className="flex items-start gap-[5px]">
                <span className="text-xs text-text-subtle w-[100px] pt-1">Sub Topic</span>
                <span className="text-xs text-text-subtle pt-1">:</span>
                <div className="flex flex-wrap gap-1.5">
                  {test.sub_topics.map((st) => (
                    <TopicPill key={st}>{st}</TopicPill>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-[5px] border border-border-light rounded-lg h-8 px-1.5 shrink-0 self-end">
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
      </div>
    </div>
  )
}
