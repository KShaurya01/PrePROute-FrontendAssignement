import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import { questionsApi, testsApi } from '../api'
import type { Question, Test } from '../types'
import { Button } from '../components/ui/Button'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { TestSummaryCard } from '../components/ui/TestSummaryCard'

export function PreviewPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [test, setTest] = useState<Test | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [loading, setLoading] = useState(true)
  const [publishing, setPublishing] = useState(false)
  const [published, setPublished] = useState(false)

  useEffect(() => {
    if (!id) return
    const load = async () => {
      try {
        const testRes = await testsApi.getById(id)
        setTest(testRes.data.data)
        if (testRes.data.data.questions?.length) {
          const qRes = await questionsApi.fetchBulk(testRes.data.data.questions)
          setQuestions(qRes.data.data)
        }
      } catch {
        alert('Failed to load test')
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [id])

  const handlePublish = async () => {
    if (!id) return
    setPublishing(true)
    try {
      await testsApi.publish(id)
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

  return (
    <div>
      <PageSection
        breadcrumbs={[{ label: 'Test Creation', to: '/' }]}
        actions={
          <Button
            variant="publish"
            className="!w-40"
            onClick={handlePublish}
            loading={publishing}
            disabled={published}
          >
            Publish
          </Button>
        }
      />

      <PageContent>
        {published && (
          <div className="flex items-center gap-3 bg-green-50 border border-green-200 text-green-700 px-4 py-3 rounded-xl">
            <CheckCircle size={20} />
            <span className="font-medium">Test published successfully! Redirecting to dashboard...</span>
          </div>
        )}

        <div className="flex items-center gap-5">
          <h2 className="text-base font-medium text-text-medium leading-6">Test created</h2>
          <span className="inline-flex h-8 items-center px-2.5 rounded-lg border-[0.5px] border-[#0c9d61] bg-[#f2faf6] text-xs text-[#0c9d61]">
            Ready to publish
          </span>
        </div>

        <TestSummaryCard test={test} onEdit={() => navigate(`/tests/${id}/edit`)} />

        <div className="form-card p-6">
          <h3 className="text-base font-medium text-text-medium mb-1">Live Until</h3>
          <p className="text-base text-text-subtle mb-6">
            Choose how long this test should remain available on the platform.
          </p>

          <h3 className="text-base font-semibold text-text-medium mb-4">
            Questions ({questions.length})
          </h3>

          {questions.length === 0 ? (
            <div className="py-8 text-center text-text-subtle">
              No questions added yet.{' '}
              <button
                type="button"
                onClick={() => navigate(`/tests/${id}/questions`)}
                className="text-brand-logo hover:underline"
              >
                Add questions
              </button>
            </div>
          ) : (
            <div className="space-y-4 max-h-[400px] overflow-y-auto">
              {questions.map((q, i) => (
                <div key={q.id || i} className="border border-border-light rounded-lg p-5">
                  <div className="flex items-start gap-3 mb-4">
                    <span className="text-xs font-bold text-white bg-[#7489ff] px-2.5 py-1 rounded-lg shrink-0">
                      Q{i + 1}
                    </span>
                    <p className="text-base font-medium flex-1">{q.question}</p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 ml-10">
                    {(['option1', 'option2', 'option3', 'option4'] as const).map((key, idx) => (
                      <div
                        key={key}
                        className={`flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm border ${
                          q.correct_option === key
                            ? 'bg-green-50 border-green-200 text-green-800 font-medium'
                            : 'bg-gray-50 border-border-light'
                        }`}
                      >
                        <span className="text-text-subtle w-5">{String.fromCharCode(65 + idx)}.</span>
                        {q[key]}
                        {q.correct_option === key && (
                          <CheckCircle size={14} className="text-green-600 ml-auto" />
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2">
          <Button variant="danger" onClick={() => navigate('/')} className="!w-40">
            Exit Test Creation
          </Button>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button variant="cancel" onClick={() => navigate(`/tests/${id}/questions`)} className="!w-40">
              Edit Questions
            </Button>
            <Button
              onClick={handlePublish}
              loading={publishing}
              disabled={published}
              className="!w-40"
            >
              Publish Test
            </Button>
          </div>
        </div>
      </PageContent>
    </div>
  )
}
