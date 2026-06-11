import { useCallback, useEffect, useRef, useState } from 'react'
import axios from 'axios'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import {
  Trash2,
  Plus,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Download,
} from 'lucide-react'
import { questionsApi, subjectsApi, testsApi } from '../api'
import type { CorrectOption, SubTopic, Test, Topic } from '../types'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { RichTextEditor } from '../components/ui/RichTextEditor'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { TestSummaryCard } from '../components/ui/TestSummaryCard'
import { useTestStore } from '../store/testStore'
import { CSV_TEMPLATE, parseQuestionsCsv } from '../utils/csvQuestions'
import { readImageAsDataUrl, stripHtml } from '../utils/media'
import {
  buildBulkQuestionPayload,
  buildSubTopicMap,
  buildTopicMap,
  resolveSubTopicId,
  resolveTopicId,
} from '../utils/questionPayload'

const questionSchema = z.object({
  question: z.string().refine((value) => stripHtml(value).length > 0, 'Question text is required'),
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

const emptyForm: QuestionForm = {
  question: '',
  option1: '',
  option2: '',
  option3: '',
  option4: '',
  correct_option: 'option1',
}

export function AddQuestionsPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const csvInputRef = useRef<HTMLInputElement>(null)
  const mediaInputRef = useRef<HTMLInputElement>(null)
  const {
    draftQuestions,
    setDraftQuestions,
    addQuestion,
    addQuestions,
    updateQuestion,
    setActiveQuestionIndex,
    setSidebarQuestionTotal,
    registerSelectQuestion,
    unregisterSelectQuestion,
  } = useTestStore()

  const [test, setTest] = useState<Test | null>(null)
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)
  const [csvMessage, setCsvMessage] = useState('')

  const {
    register,
    handleSubmit,
    control,
    reset,
    watch,
    setValue,
    formState: { errors },
  } = useForm<QuestionForm>({
    resolver: zodResolver(questionSchema),
    defaultValues: emptyForm,
  })

  const selectedTopic = watch('topic_id')
  const mediaUrl = watch('media_url')
  const totalQ = test?.total_questions || 50
  const viewingIndex = editIndex ?? draftQuestions.length
  const currentQ = Math.min(viewingIndex + 1, totalQ)

  const loadQuestionAtIndex = useCallback(
    (index: number) => {
      const safeIndex = Math.max(0, index)
      setActiveQuestionIndex(safeIndex)

      if (safeIndex < draftQuestions.length) {
        setEditIndex(safeIndex)
        reset({ ...draftQuestions[safeIndex], correct_option: draftQuestions[safeIndex].correct_option })
        return
      }

      setEditIndex(null)
      reset(emptyForm)
    },
    [draftQuestions, reset, setActiveQuestionIndex],
  )

  useEffect(() => {
    registerSelectQuestion(loadQuestionAtIndex)
    return () => unregisterSelectQuestion()
  }, [loadQuestionAtIndex, registerSelectQuestion, unregisterSelectQuestion])

  useEffect(() => {
    if (!id) return
    testsApi.getById(id).then(async (res) => {
      const testData = res.data.data
      setTest(testData)
      setSidebarQuestionTotal(testData.total_questions)
      if (testData.questions?.length) {
        const qRes = await questionsApi.fetchBulk(testData.questions)
        const subjectRes = await subjectsApi.getAll()
        const subject = subjectRes.data.data.find((s) => s.name === testData.subject)
        let loadedTopics: Topic[] = []
        let loadedSubTopics: SubTopic[] = []

        if (subject) {
          const topicRes = await subjectsApi.getTopics(subject.id)
          loadedTopics = topicRes.data.data
          const topicIds = [
            ...new Set(
              qRes.data.data
                .map((q) => resolveTopicId(q.topic, loadedTopics))
                .filter((topicId): topicId is string => Boolean(topicId)),
            ),
          ]
          if (topicIds.length > 0) {
            const subTopicRes = await subjectsApi.getSubTopicsByTopics(topicIds)
            loadedSubTopics = subTopicRes.data.data
          }
        }

        const loaded = qRes.data.data.map((q) => ({
          id: q.id,
          question: q.question,
          option1: q.option1,
          option2: q.option2,
          option3: q.option3,
          option4: q.option4,
          correct_option: q.correct_option,
          explanation: q.explanation,
          difficulty: q.difficulty,
          topic_id: resolveTopicId(q.topic, loadedTopics),
          sub_topic_id: resolveSubTopicId(q.sub_topic, loadedSubTopics),
          media_url: q.media_url,
        }))
        setDraftQuestions(loaded)
        if (loaded.length > 0) {
          setEditIndex(0)
          setActiveQuestionIndex(0)
          reset({ ...loaded[0], correct_option: loaded[0].correct_option })
        }
      }
    })
  }, [id, reset, setActiveQuestionIndex, setDraftQuestions, setSidebarQuestionTotal])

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
    if (!selectedTopic) {
      setSubTopics([])
      return
    }
    subjectsApi.getSubTopics(selectedTopic).then((res) => setSubTopics(res.data.data))
  }, [selectedTopic])

  const onAddQuestion = (data: QuestionForm) => {
    if (editIndex !== null) {
      updateQuestion(editIndex, { ...data, id: draftQuestions[editIndex].id })
      setEditIndex(null)
      reset(emptyForm)
      setActiveQuestionIndex(draftQuestions.length)
      return
    }

    addQuestion(data)
    reset(emptyForm)
    setActiveQuestionIndex(draftQuestions.length + 1)
  }

  const handleSaveAndContinue = async () => {
    if (draftQuestions.length === 0) {
      alert('Please add at least one question')
      return
    }
    if (!id || !test?.subject) return
    setSaving(true)
    try {
      const newQuestions = draftQuestions.filter((q) => !q.id)
      let questionIds = draftQuestions.filter((q) => q.id).map((q) => q.id!)
      if (newQuestions.length > 0) {
        const topicMap = buildTopicMap(topics)
        const topicIds = [
          ...new Set(newQuestions.map((q) => q.topic_id).filter((topicId): topicId is string => Boolean(topicId))),
        ]
        const subTopicRes = topicIds.length
          ? await subjectsApi.getSubTopicsByTopics(topicIds)
          : { data: { data: [] as SubTopic[] } }
        const subTopicMap = buildSubTopicMap(subTopicRes.data.data)

        const res = await questionsApi.bulkCreate(
          newQuestions.map((q) =>
            buildBulkQuestionPayload(q, id, test.subject, topicMap, subTopicMap),
          ),
        )
        questionIds = [...questionIds, ...res.data.data.map((q) => q.id!)]
      }
      await testsApi.update(id, {
        questions: questionIds,
        total_questions: questionIds.length,
        total_marks: test?.total_marks,
      })
      navigate(`/tests/${id}/preview`)
    } catch (err: unknown) {
      const message =
        axios.isAxiosError(err) && err.response?.data?.message
          ? String(err.response.data.message)
          : 'Failed to save questions. Please try again.'
      alert(message)
    } finally {
      setSaving(false)
    }
  }

  const handlePrevQuestion = () => {
    if (viewingIndex > 0) loadQuestionAtIndex(viewingIndex - 1)
  }

  const handleNextQuestion = () => {
    const maxIndex = Math.max(draftQuestions.length, 1) - 1
    if (viewingIndex < maxIndex) {
      loadQuestionAtIndex(viewingIndex + 1)
      return
    }
    if (viewingIndex === draftQuestions.length - 1) {
      loadQuestionAtIndex(draftQuestions.length)
    }
  }

  const handleDeleteAllEdits = () => {
    reset(emptyForm)
    setEditIndex(null)
    setActiveQuestionIndex(draftQuestions.length)
  }

  const handleCsvUpload = async (file: File | undefined) => {
    if (!file) return
    setCsvMessage('')
    try {
      const text = await file.text()
      const parsed = parseQuestionsCsv(text)
      if (parsed.length === 0) {
        setCsvMessage('No valid questions found in CSV. Check the format and try again.')
        return
      }
      const startIndex = draftQuestions.length
      addQuestions(parsed)
      setCsvMessage(`Imported ${parsed.length} question${parsed.length === 1 ? '' : 's'} from CSV.`)
      setEditIndex(startIndex)
      setActiveQuestionIndex(startIndex)
      reset({ ...parsed[0], correct_option: parsed[0].correct_option })
    } catch {
      setCsvMessage('Failed to read CSV file.')
    }
  }

  const handleMediaFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const dataUrl = await readImageAsDataUrl(file)
      setValue('media_url', dataUrl, { shouldDirty: true })
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to upload image')
    }
  }

  const downloadCsvTemplate = () => {
    const blob = new Blob([CSV_TEMPLATE], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = 'sample-questions.csv'
    link.click()
    URL.revokeObjectURL(url)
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
                onClick={() => csvInputRef.current?.click()}
                className="h-10 flex items-center gap-1.5 px-2.5 rounded-lg bg-[#fafafa] text-sm font-medium text-border-strong hover:bg-gray-100"
              >
                <FileSpreadsheet size={16} /> CSV
              </button>
              <button
                type="button"
                onClick={downloadCsvTemplate}
                className="h-10 flex items-center gap-1.5 px-2.5 rounded-lg border border-border-light text-sm font-medium text-text-subtle hover:bg-gray-50"
              >
                <Download size={16} /> Template
              </button>
              <input
                ref={csvInputRef}
                type="file"
                accept=".csv,text/csv"
                className="hidden"
                onChange={(e) => {
                  void handleCsvUpload(e.target.files?.[0])
                  e.target.value = ''
                }}
              />
            </div>
          </div>
          {csvMessage && (
            <p className="text-sm text-brand-logo mb-4">{csvMessage}</p>
          )}
        </div>

        <div className="form-card p-6">
          <button
            type="button"
            onClick={handleDeleteAllEdits}
            className="flex items-center gap-1.5 mb-8 h-8 text-text-subtle hover:text-text-medium"
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
            </svg>
            <span className="text-sm">Delete All Edits</span>
          </button>

          <form onSubmit={handleSubmit(onAddQuestion)} className="space-y-5">
            <Controller
              name="question"
              control={control}
              render={({ field }) => (
                <RichTextEditor
                  value={field.value || ''}
                  onChange={field.onChange}
                  error={errors.question?.message}
                  onImageUploaded={(dataUrl) => setValue('media_url', dataUrl, { shouldDirty: true })}
                />
              )}
            />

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
                  <button
                    type="button"
                    onClick={() => setValue(`option${i + 1}` as 'option1', '', { shouldDirty: true })}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle hover:text-red-500"
                  >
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
              <button
                type="button"
                onClick={handlePrevQuestion}
                disabled={viewingIndex === 0}
                className="p-2 rounded-full border border-border-light hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={handleNextQuestion}
                disabled={viewingIndex >= draftQuestions.length}
                className="p-2 rounded-full border border-border-light hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed"
              >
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

            <div className="space-y-3">
              <Input label="Media URL (optional)" placeholder="https://... or upload image" {...register('media_url')} />
              <div className="flex items-center gap-3 flex-wrap">
                <Button
                  type="button"
                  variant="secondary"
                  className="!w-auto"
                  onClick={() => mediaInputRef.current?.click()}
                >
                  Upload Image
                </Button>
                <input
                  ref={mediaInputRef}
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    void handleMediaFile(e.target.files?.[0])
                    e.target.value = ''
                  }}
                />
                {mediaUrl && (
                  <img
                    src={mediaUrl}
                    alt="Question media preview"
                    className="h-16 w-16 rounded-lg object-cover border border-border-light"
                  />
                )}
              </div>
            </div>

            <div className="flex gap-3">
              {editIndex !== null && (
                <Button
                  type="button"
                  variant="secondary"
                  className="!w-auto"
                  onClick={() => loadQuestionAtIndex(draftQuestions.length)}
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
