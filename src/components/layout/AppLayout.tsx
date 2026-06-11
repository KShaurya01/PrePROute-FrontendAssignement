import { useState } from 'react'
import { Outlet, useLocation } from 'react-router-dom'
import { SideNav } from './SideNav'
import { TopNav } from './TopNav'
import { CollapsedSidebar } from './CollapsedSidebar'
import { useTestStore } from '../../store/testStore'

export function AppLayout() {
  const location = useLocation()
  const [menuOpen, setMenuOpen] = useState(false)
  const isQuestionsPage = /\/tests\/[^/]+\/questions/.test(location.pathname)
  const isPreviewPage = /\/tests\/[^/]+\/preview/.test(location.pathname)
  const isCollapsedLayout = isQuestionsPage || isPreviewPage
  const draftQuestions = useTestStore((s) => s.draftQuestions)
  const sidebarQuestionTotal = useTestStore((s) => s.sidebarQuestionTotal)
  const activeQuestionIndex = useTestStore((s) => s.activeQuestionIndex)
  const selectQuestion = useTestStore((s) => s.selectQuestion)

  if (isCollapsedLayout) {
    const showQuestions = isQuestionsPage || isPreviewPage
    const totalQuestions = isPreviewPage
      ? sidebarQuestionTotal
      : Math.max(draftQuestions.length, activeQuestionIndex + 1, 1)
    const completedCount = draftQuestions.length

    return (
      <div className="flex min-h-screen bg-white min-w-0">
        <CollapsedSidebar
          showQuestions={showQuestions}
          totalQuestions={totalQuestions}
          currentIndex={isPreviewPage ? -1 : activeQuestionIndex}
          completedCount={completedCount}
          onSelectQuestion={(index) => selectQuestion?.(index)}
        />
        <div className="flex-1 flex flex-col min-w-0 w-full">
          <TopNav onMenuClick={() => setMenuOpen(true)} />
          <div className="lg:hidden">
            <SideNav open={menuOpen} onClose={() => setMenuOpen(false)} />
          </div>
          <main className="flex-1 overflow-auto min-w-0 app-main">
            <Outlet />
          </main>
        </div>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen bg-white min-w-0">
      <SideNav open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="flex-1 flex flex-col min-w-0 w-full">
        <TopNav onMenuClick={() => setMenuOpen(true)} />
        <main className="flex-1 overflow-auto min-w-0 app-main">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
