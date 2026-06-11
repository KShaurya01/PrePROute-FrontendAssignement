import clsx from 'clsx'
import {
  QUESTION_CHEVRON_ICON,
  QUESTION_COLLAPSE_ICON,
  QUESTION_EMPTY_ICON,
  QUESTION_TICK_ICON,
} from '../../assets/images'

interface QuestionsSidebarProps {
  totalQuestions: number
  currentIndex: number
  onSelect: (index: number) => void
  completedCount: number
  className?: string
}

export function QuestionsSidebar({
  totalQuestions,
  currentIndex,
  onSelect,
  completedCount,
  className,
}: QuestionsSidebarProps) {
  const questionCount = Math.max(totalQuestions, completedCount, currentIndex + 1)

  return (
    <aside
      className={clsx(
        'bg-white border-r border-border-light flex flex-col overflow-hidden',
        className,
      )}
    >
      <div className="flex-1 overflow-y-auto pt-[100px] px-2.5 pb-8">
        <div className="flex flex-col gap-[30px]">
          <div className="flex flex-col gap-[30px]">
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium text-text-subtle leading-[1.5]">Question creation</p>
              <img src={QUESTION_COLLAPSE_ICON} alt="" className="w-[18px] h-[18px] rotate-90 object-contain" />
            </div>
            <div className="flex gap-[5px] text-sm text-text-subtle leading-[1.5]">
              <span className="font-normal">Total Questions</span>
              <span className="font-normal">.</span>
              <span className="font-medium">{totalQuestions || '—'}</span>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            {Array.from({ length: questionCount }, (_, i) => {
              const isDone = i < completedCount
              const isActive = i === currentIndex
              const isPending = !isDone && !isActive

              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => onSelect(i)}
                  className={clsx(
                    'w-full h-8 flex items-center justify-between px-2.5 rounded-lg text-xs leading-[1.5] transition-colors',
                    isActive && 'bg-[#f2faf6] border-[0.5px] border-[#0c9d61] text-[#0c9d61]',
                    isDone && !isActive && 'border-[0.5px] border-[#0c9d61] text-[#0c9d61]',
                    isPending && 'border-[0.5px] border-border-medium text-border-medium',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    {isDone || isActive ? (
                      <img src={QUESTION_TICK_ICON} alt="" className="w-4 h-4 object-contain" />
                    ) : (
                      <img src={QUESTION_EMPTY_ICON} alt="" className="w-4 h-4 object-contain" />
                    )}
                    Question {i + 1}
                  </span>
                  <img src={QUESTION_CHEVRON_ICON} alt="" className="w-3 h-3 -rotate-90 object-contain opacity-70" />
                </button>
              )
            })}
          </div>
        </div>
      </div>
    </aside>
  )
}
