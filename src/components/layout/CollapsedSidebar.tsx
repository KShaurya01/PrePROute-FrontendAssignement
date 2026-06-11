import { useLocation } from 'react-router-dom'
import { Logo } from '../ui/Logo'
import { IconRail } from './IconRail'
import { QuestionsSidebar } from './QuestionsSidebar'

interface CollapsedSidebarProps {
  showQuestions?: boolean
  totalQuestions?: number
  currentIndex?: number
  completedCount?: number
  onSelectQuestion?: (index: number) => void
}

export function CollapsedSidebar({
  showQuestions = false,
  totalQuestions = 50,
  currentIndex = 0,
  completedCount = 0,
  onSelectQuestion,
}: CollapsedSidebarProps) {
  const { pathname } = useLocation()

  return (
    <div className="hidden lg:block relative w-[240px] shrink-0 min-h-screen">
      <IconRail pathname={pathname} offsetTop className="absolute inset-y-0 left-0" />

      <div className="absolute top-0 left-0 z-10 w-[240px] h-[160px] bg-white border-b border-r border-border-light">
        <Logo className="absolute left-9 top-5 h-[41px] w-[169px]" />
      </div>

      {showQuestions && (
        <QuestionsSidebar
          totalQuestions={totalQuestions}
          currentIndex={currentIndex}
          completedCount={completedCount}
          onSelect={onSelectQuestion ?? (() => {})}
          className="absolute top-[160px] left-[46px] bottom-0 w-[194px]"
        />
      )}
    </div>
  )
}
