import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Bold, Italic, Underline, Link, List, ListOrdered, Image, Table,
  Trash2, Plus, FileSpreadsheet, ChevronLeft, ChevronRight,
} from 'lucide-react'
import { questionsApi, subjectsApi, testsApi } from '../api'
import type { CorrectOption, SubTopic, Test, Topic } from '../types'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { TestSummaryCard } from '../components/ui/TestSummaryCard'
import { useTestStore } from '../store/testStore'

const questionSchema = z.object({
  question: z.string().min(1, 'Question text is required'),
  option1: z.string().min(1, 'Option 1 is required'),
  option2: z.string().min(1, 'Option 2 is required'),
  option3: z.string().min(1, 'Option 3 is required'),
  option4: z.string().min(1, 'Option 4 is required'),
  correct_option: z.enum(['option1', 'option2', 'option3', 'option4']),
  explanation: z.string().optional(),
  difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
  topic_id: z.string().optional(),
  sub_topic_id: z.string().optional(),
  media_url: z.string().optional(),
})

type QuestionForm = z.infer<typeof questionSchema>

const OPTIONS: { value: CorrectOption; label: string }[] = [
  { value: 'option1', label: 'Option 1' },
  { value: 'option2', label: 'Option 2' },
  { value: 'option3', label: 'Option 3' },
  { value: 'option4', label: 'Option 4' },
]

const TOOLBAR_ICONS = [Bold, Italic, Underline, Link, List, ListOrdered, Table, Image]

export function AddQuestionsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { draftQuestions, setDraftQuestions, addQuestion, updateQuestion } = useTestStore()

  const [test, setTest] = useState<Test | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    formState: { errors },
  } = useForm<QuestionForm>({
    resolver: zodResolver(questionSchema),
    defaultValues: { correct_option: 'option1' },
  })

  const selectedTopic = watch('topic_id')
  const currentQ = editIndex !== null ? editIndex + 1 : draftQuestions.length + 1
  const totalQ = test?.total_questions || 50

  useEffect(() => {
    if (!id) return
    testsApi.getById(id).then(async (res) => {
      const testData = res.data.data
      setTest(testData)
      if (testData.questions?.length) {
        const qRes = await questionsApi.fetchBulk(testData.questions)
        setDraftQuestions(
          qRes.data.data.map((q) => ({
            id: q.id,
            question: q.question,
            option1: q.option1,
            option2: q.option2,
            option3: q.option3,
            option4: q.option4,
            correct_option: q.correct_option,
            explanation: q.explanation,
            difficulty: q.difficulty,
            topic_id: q.topic_id,
            sub_topic_id: q.sub_topic_id,
            media_url: q.media_url,
          })),
        )
      }
    })
  }, [id, setDraftQuestions])

  useEffect(() => {
    if (!test) return
    subjectsApi.getAll().then(async (res) => {
      const subject = res.data.data.find((s) => s.name === test.subject)
      if (subject) {
        const topicRes = await subjectsApi.getTopics(subject.id)
        setTopics(topicRes.data.data)
      }
    })
  }, [test])

  useEffect(() => {
    if (!selectedTopic) { setSubTopics([]); return }
    subjectsApi.getSubTopics(selectedTopic).then((res) => setSubTopics(res.data.data))
  }, [selectedTopic])

  const onAddQuestion = (data: QuestionForm) => {
    if (editIndex !== null) {
      updateQuestion(editIndex, { ...data, id: draftQuestions[editIndex].id })
      setEditIndex(null)
    } else {
      addQuestion(data)
    }
    reset({ correct_option: 'option1' })
  }

  const handleSaveAndContinue = async () => {
    if (draftQuestions.length === 0) {
      alert('Please add at least one question')
      return
    }
    if (!id) return
    setSaving(true)
    try {
      const newQuestions = draftQuestions.filter((q) => !q.id)
      let questionIds = draftQuestions.filter((q) => q.id).map((q) => q.id!)
      if (newQuestions.length > 0) {
        const res = await questionsApi.bulkCreate(
          newQuestions.map((q) => ({ type: 'mcq' as const, ...q, test_id: id })),
        )
        questionIds = [...questionIds, ...res.data.data.map((q) => q.id!)]
      }
      await testsApi.update(id, {
        questions: questionIds,
        total_questions: questionIds.length,
        total_marks: test?.total_marks,
      })
      navigate(`/tests/${id}/preview`)
    } catch {
      alert('Failed to save questions. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <PageSection
        breadcrumbs={[
          { label: 'Test Creation', to: '/' },
          { label: 'Create Test', to: `/tests/${id}/edit` },
          { label: 'Chapter Wise' },
        ]}
        actions={
          <Button variant="publish" className="!w-[200px]" onClick={handleSaveAndContinue} loading={saving}>
            Publish
          </Button>
        }
      />

      <PageContent>
        {test && (
          <TestSummaryCard test={test} onEdit={() => navigate(`/tests/${id}/edit`)} />
        )}

        <div className="py-3.5">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-5">
            <h3 className="text-base font-medium leading-6">
              <span className="text-[#07013c]">Question {currentQ}</span>
              <span className="text-[#97bcf0]">/{totalQ}</span>
            </h3>
            <div className="flex items-center gap-2.5 flex-wrap">
              <button
                type="button"
                className="h-10 flex items-center gap-1.5 px-2.5 rounded-lg bg-[#fafafa] text-sm font-medium text-border-strong"
              >
                <Plus size={16} /> MCQ
              </button>
              <button
                type="button"
                className="h-10 flex items-center gap-1.5 px-2.5 rounded-lg bg-[#fafafa] text-sm font-medium text-border-strong"
              >
                <FileSpreadsheet size={16} /> CSV
              </button>
            </div>
          </div>
        </div>

        <div className="form-card p-6">
          <div className="flex items-center gap-1.5 mb-8 h-8">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#6b7180" strokeWidth="1.5">
              <path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            </svg>
            <span className="text-sm text-text-subtle">Delete All Edits</span>
          </div>

          <form onSubmit={handleSubmit(onAddQuestion)} className="space-y-5">
            <div className="border border-border-light rounded-lg overflow-hidden">
              <div className="flex items-center gap-1 px-3 py-2 border-b border-border-light bg-gray-50">
                {TOOLBAR_ICONS.map((Icon, i) => (
                  <button key={i} type="button" className="p-1.5 rounded hover:bg-white text-text-subtle">
                    <Icon size={16} />
                  </button>
                ))}
              </div>
              <textarea
                className="w-full min-h-28 px-4 py-3 text-base outline-none resize-y"
                placeholder="Enter question text..."
                {...register('question')}
              />
              {errors.question && <p className="text-sm text-red-500 px-4 pb-2">{errors.question.message}</p>}
            </div>

            <p className="text-sm font-medium text-text-subtle">Type the options below</p>
            {OPTIONS.map((opt, i) => (
              <div key={opt.value} className="flex items-center gap-3">
                <Controller
                  name="correct_option"
                  control={control}
                  render={({ field }) => (
                    <input
                      type="radio"
                      checked={field.value === opt.value}
                      onChange={() => field.onChange(opt.value)}
                      className="w-6 h-6 accent-brand-primary shrink-0"
                    />
                  )}
                />
                <div className="flex-1 relative">
                  <input
                    className="h-12 w-full rounded-lg border-[0.5px] border-border-strong px-4 pr-10 text-base outline-none focus:border-brand-primary"
                    placeholder={opt.label}
                    {...register(`option${i + 1}` as 'option1')}
                  />
                  <button type="button" className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}

            <div>
              <label className="text-base font-medium text-text-medium block mb-2">Add Solution</label>
              <textarea
                className="w-full min-h-20 rounded-lg border-[0.5px] border-border-strong px-4 py-3 text-base outline-none focus:border-brand-primary resize-y"
                placeholder="Enter solution..."
                {...register('explanation')}
              />
            </div>

            <div className="flex justify-center gap-4 py-2">
              <button type="button" className="p-2 rounded-full border border-border-light hover:bg-gray-50">
                <ChevronLeft size={18} />
              </button>
              <button type="button" className="p-2 rounded-full border border-border-light hover:bg-gray-50">
                <ChevronRight size={18} />
              </button>
            </div>

            <div>
              <p className="text-base font-medium text-text-medium mb-4">Question settings</p>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <Controller
                  name="difficulty"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Level of Difficulty"
                      options={[
                        { value: 'easy', label: 'Easy' },
                        { value: 'medium', label: 'Medium' },
                        { value: 'hard', label: 'Hard' },
                      ]}
                      {...field}
                      value={field.value || ''}
                    />
                  )}
                />
                <Controller
                  name="topic_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Topic"
                      options={topics.map((t) => ({ value: t.id, label: t.name }))}
                      {...field}
                      value={field.value || ''}
                    />
                  )}
                />
                <Controller
                  name="sub_topic_id"
                  control={control}
                  render={({ field }) => (
                    <Select
                      label="Sub-topic"
                      options={subTopics.map((st) => ({ value: st.id, label: st.name }))}
                      {...field}
                      value={field.value || ''}
                    />
                  )}
                />
              </div>
            </div>

            <Input label="Media URL (optional)" placeholder="https://..." {...register('media_url')} />

            <div className="flex gap-3">
              {editIndex !== null && (
                <Button
                  type="button"
                  variant="secondary"
                  className="!w-auto"
                  onClick={() => { setEditIndex(null); reset({ correct_option: 'option1' }) }}
                >
                  Cancel Edit
                </Button>
              )}
              <Button type="submit" className="!w-auto">
                {editIndex !== null ? 'Update Question' : 'Add Another Question'}
              </Button>
            </div>
          </form>
        </div>

        <div className="flex flex-col-reverse sm:flex-row sm:justify-between gap-3 pt-2">
          <Button variant="danger" onClick={() => navigate('/')} className="!w-40">
            Exit Test Creation
          </Button>
          <Button onClick={handleSaveAndContinue} loading={saving} className="!w-[200px]">
            Next
          </Button>
        </div>
      </PageContent>
    </div>
  )
}
