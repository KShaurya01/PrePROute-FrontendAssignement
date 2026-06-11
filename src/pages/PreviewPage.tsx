import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Calendar, CheckCircle, ChevronDown, Clock } from 'lucide-react'
import { questionsApi, testsApi } from '../api'
import type { Question, Test } from '../types'
import { Button } from '../components/ui/Button'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { TestSummaryCard } from '../components/ui/TestSummaryCard'
import { useTestStore } from '../store/testStore'

type PublishTab = 'now' | 'schedule'
type LiveUntilOption = 'always' | '1week' | '2weeks' | '3weeks' | '1month' | 'custom'

const LIVE_UNTIL_OPTIONS: { value: LiveUntilOption; label: string }[] = [
  { value: 'always', label: 'Always Available' },
  { value: '1week', label: '1 Week' },
  { value: '2weeks', label: '2 Weeks' },
  { value: '3weeks', label: '3 Weeks' },
  { value: '1month', label: '1 Month' },
  { value: 'custom', label: 'Custom Duration' },
]

function defaultCustomDate(): string {
  const date = new Date()
  date.setMonth(date.getMonth() + 1)
  return date.toISOString().slice(0, 10)
}

function defaultCustomTime(): string {
  return '23:59'
}

function getExpiryDate(
  option: LiveUntilOption,
  customDate: string,
  customTime: string,
): string | null {
  if (option === 'always') return null

  const date = new Date()
  switch (option) {
    case '1week':
      date.setDate(date.getDate() + 7)
      break
    case '2weeks':
      date.setDate(date.getDate() + 14)
      break
    case '3weeks':
      date.setDate(date.getDate() + 21)
      break
    case '1month':
      date.setMonth(date.getMonth() + 1)
      break
    case 'custom':
      return new Date(`${customDate}T${customTime}`).toISOString()
    default:
      break
  }
  return date.toISOString()
}

export function PreviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const {
    setDraftQuestions,
    setSidebarQuestionTotal,
    setActiveQuestionIndex,
    registerSelectQuestion,
    unregisterSelectQuestion,
  } = useTestStore()

  const [test, setTest] = useState<Test | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [published, setPublished] = useState(false)
  const [publishTab, setPublishTab] = useState<PublishTab>('now')
  const [liveUntilOption, setLiveUntilOption] = useState<LiveUntilOption>('custom')
  const [customEndDate, setCustomEndDate] = useState(defaultCustomDate)
  const [customEndTime, setCustomEndTime] = useState(defaultCustomTime)
  const [scheduleDate, setScheduleDate] = useState(defaultCustomDate)
  const [scheduleTime, setScheduleTime] = useState('09:00')

  useEffect(() => {
    registerSelectQuestion((index) => {
      setActiveQuestionIndex(index)
      navigate(`/tests/${id}/questions`)
    })
    return () => unregisterSelectQuestion()
  }, [id, navigate, registerSelectQuestion, setActiveQuestionIndex, unregisterSelectQuestion])

  useEffect(() => {
    if (!id) return
    const load = async () => {
      try {
        const testRes = await testsApi.getById(id)
        const testData = testRes.data.data
        setTest(testData)
        setSidebarQuestionTotal(testData.total_questions)

        if (testData.questions?.length) {
          const qRes = await questionsApi.fetchBulk(testData.questions)
          const loaded = qRes.data.data
          setQuestions(loaded)
          setDraftQuestions(
            loaded.map((q) => ({
              id: q.id,
              question: q.question,
              option1: q.option1,
              option2: q.option2,
              option3: q.option3,
              option4: q.option4,
              correct_option: q.correct_option,
              explanation: q.explanation,
              difficulty: q.difficulty,
              media_url: q.media_url,
            })),
          )
        } else {
          setDraftQuestions([])
        }
      } catch {
        alert('Failed to load test')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id, setDraftQuestions, setSidebarQuestionTotal])

  const handleConfirm = async () => {
    if (!id) return
    setPublishing(true)
    try {
      const payload: {
        expiry_date?: string
        scheduled_date?: string
        status?: 'live'
      } = {}

      if (publishTab === 'now') {
        const expiry = getExpiryDate(liveUntilOption, customEndDate, customEndTime)
        if (expiry) payload.expiry_date = expiry
        payload.status = 'live'
      } else {
        payload.scheduled_date = new Date(`${scheduleDate}T${scheduleTime}`).toISOString()
        const expiry = getExpiryDate(liveUntilOption, customEndDate, customEndTime)
        if (expiry) payload.expiry_date = expiry
      }

      const res = await testsApi.update(id, payload)
      setTest(res.data.data)
      setPublished(true)
      setTimeout(() => navigate('/'), 2000)
    } catch {
      alert('Failed to publish test')
    } finally {
      setPublishing(false)
    }
  }

  if (loading) {
    return <div className="p-12 text-center text-text-subtle">Loading preview...</div>
  }

  if (!test) {
    return <div className="p-12 text-center text-text-subtle">Test not found</div>
  }

  const isLive = test.status === 'live'
  const questionCount = questions.length

  return (
    <div>
      <PageSection breadcrumbs={[{ label: 'Test creation' }]} />

      <PageContent className="gap-[30px]">
        {published && (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl">
            <CheckCircle size={20} />
            <span className="font-medium">Test published successfully! Redirecting to dashboard...</span>
          </div>
        )}

        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="text-base font-medium text-text-medium leading-6">Test created</h2>
          {questionCount > 0 && (
            <span className="inline-flex h-8 items-center gap-1.5 px-2.5 rounded-lg border-[0.5px] border-[#0c9d61] bg-[#f2faf6] text-xs text-[#0c9d61]">
              <CheckCircle size={14} />
              All {questionCount} Questions done
            </span>
          )}
        </div>

        <TestSummaryCard
          test={test}
          variant="preview"
          onEdit={() => navigate(`/tests/${id}/edit`)}
        />

        <div className="form-card p-6">
          <div className="flex gap-8 border-b border-border-light mb-6">
            <button
              type="button"
              onClick={() => setPublishTab('now')}
              className={`pb-3 text-base transition-colors ${
                publishTab === 'now'
                  ? 'font-medium text-text-medium border-b-2 border-brand-logo -mb-px'
                  : 'text-text-subtle'
              }`}
            >
              Publish Now
            </button>
            <button
              type="button"
              onClick={() => setPublishTab('schedule')}
              className={`pb-3 text-base transition-colors ${
                publishTab === 'schedule'
                  ? 'font-medium text-text-medium border-b-2 border-brand-logo -mb-px'
                  : 'text-text-subtle'
              }`}
            >
              Schedule Publish
            </button>
          </div>

          {publishTab === 'schedule' && (
            <div className="mb-8">
              <p className="text-sm text-text-subtle mb-4">
                Choose when this test should go live on the platform.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-text-medium">Select Publish Date</span>
                  <div className="relative">
                    <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none" />
                    <input
                      type="date"
                      value={scheduleDate}
                      onChange={(e) => setScheduleDate(e.target.value)}
                      disabled={isLive}
                      className="h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white pl-10 pr-4 text-base text-text-medium outline-none focus:border-brand-primary"
                    />
                  </div>
                </label>
                <label className="flex flex-col gap-2">
                  <span className="text-sm font-medium text-text-medium">Select Publish Time</span>
                  <div className="relative">
                    <Clock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none" />
                    <input
                      type="time"
                      value={scheduleTime}
                      onChange={(e) => setScheduleTime(e.target.value)}
                      disabled={isLive}
                      className="h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white pl-10 pr-4 text-base text-text-medium outline-none focus:border-brand-primary"
                    />
                  </div>
                </label>
              </div>
            </div>
          )}

          <h3 className="text-base font-medium text-text-medium mb-1">Live Until</h3>
          <p className="text-sm text-text-subtle mb-5">
            Choose how long this test should remain available on the platform.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-10 gap-y-4 max-w-2xl mb-6">
            {LIVE_UNTIL_OPTIONS.map((option) => (
              <label key={option.value} className="flex items-center gap-3 cursor-pointer">
                <input
                  type="radio"
                  name="liveUntil"
                  value={option.value}
                  checked={liveUntilOption === option.value}
                  onChange={() => setLiveUntilOption(option.value)}
                  disabled={isLive}
                  className="w-5 h-5 accent-brand-primary shrink-0"
                />
                <span className="text-base text-text-medium">{option.label}</span>
              </label>
            ))}
          </div>

          {liveUntilOption === 'custom' && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-text-medium">Select End Date</span>
                <div className="relative">
                  <Calendar size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none" />
                  <input
                    type="date"
                    value={customEndDate}
                    onChange={(e) => setCustomEndDate(e.target.value)}
                    disabled={isLive}
                    className="h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white pl-10 pr-4 text-base text-text-medium outline-none focus:border-brand-primary"
                  />
                </div>
              </label>
              <label className="flex flex-col gap-2">
                <span className="text-sm font-medium text-text-medium">Select End Time</span>
                <div className="relative">
                  <ChevronDown size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none" />
                  <input
                    type="time"
                    value={customEndTime}
                    onChange={(e) => setCustomEndTime(e.target.value)}
                    disabled={isLive}
                    className="h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white px-4 text-base text-text-medium outline-none focus:border-brand-primary"
                  />
                </div>
              </label>
            </div>
          )}
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <Button
            variant="cancel"
            onClick={() => navigate(`/tests/${id}/questions`)}
            className="!w-40"
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={handleConfirm}
            loading={publishing}
            disabled={isLive}
            className="!w-40"
          >
            {isLive ? 'Published' : 'Confirm'}
          </Button>
        </div>
      </PageContent>
    </div>
  )
}
