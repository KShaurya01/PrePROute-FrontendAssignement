import { useEffect, useRef, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { useNavigate, useParams } from 'react-router-dom'
import { subjectsApi, testsApi } from '../api'
import type { Subject, SubTopic, TestDifficulty, Topic } from '../types'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { MultiSelect } from '../components/ui/MultiSelect'
import { PageContent, PageSection } from '../components/layout/PageSection'
import { TestTypeTabs } from '../components/ui/TestTypeTabs'
import { Toggle } from '../components/ui/Toggle'
import { useTestStore } from '../store/testStore'
import {
  defaultTestFormValues,
  mapSubTopicIds,
  mapTopicIds,
  resolveSubjectId,
  testToFormValues,
} from '../utils/testForm'

const testSchema = z.object({
  name: z.string().min(1, 'Test name is required'),
  subject: z.string().min(1, 'Subject is required'),
  type: z.enum(['practice', 'mock', 'pyq', 'chapterwise']),
  topics: z.array(z.string()).min(1, 'Select at least one topic'),
  sub_topics: z.array(z.string()),
  difficulty: z.enum(['easy', 'medium', 'hard']),
  total_time: z.number({ error: 'Duration is required' }).min(1, 'Duration is required'),
  correct_marks: z.number(),
  wrong_marks: z.number(),
  unattempt_marks: z.number(),
  total_questions: z.number({ error: 'Number of questions is required' }).min(1, 'Number of questions is required'),
  total_marks: z.number({ error: 'Total marks is required' }).min(1, 'Total marks is required'),
  hidden_from_moderator: z.boolean().optional(),
})

type TestForm = z.infer<typeof testSchema>

const DIFFICULTIES: { value: TestDifficulty; label: string }[] = [
  { value: 'easy', label: 'Easy' },
  { value: 'medium', label: 'Medium' },
  { value: 'hard', label: 'Difficult' },
]

function NumberInput({
  label,
  value,
  onChange,
  error,
  placeholder,
}: {
  label: string
  value: number | undefined
  onChange: (value: number) => void
  error?: string
  placeholder?: string
}) {
  return (
    <Input
      label={label}
      type="number"
      placeholder={placeholder}
      error={error}
      value={Number.isFinite(value) ? value : ''}
      onChange={(e) => onChange(e.target.value === '' ? 0 : Number(e.target.value))}
    />
  )
}

export function CreateTestPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const setCurrentTestId = useTestStore((s) => s.setCurrentTestId)
  const loadedTestIdRef = useRef<string | null>(null)
  const isHydratingRef = useRef(false)
  const previousSubjectRef = useRef('')

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])
  const [loading, setLoading] = useState(false)
  const [hydrating, setHydrating] = useState(isEdit)

  const {
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TestForm>({
    resolver: zodResolver(testSchema),
    defaultValues: defaultTestFormValues,
  })

  const selectedSubject = watch('subject')
  const selectedTopics = watch('topics')

  useEffect(() => {
    subjectsApi.getAll().then((res) => setSubjects(res.data.data))
  }, [])

  useEffect(() => {
    if (!selectedSubject) {
      setTopics([])
      setSubTopics([])
      previousSubjectRef.current = ''
      return
    }

    let active = true
    void subjectsApi.getTopics(selectedSubject).then((res) => {
      if (active) setTopics(res.data.data)
    })

    const subjectChanged =
      Boolean(previousSubjectRef.current) &&
      previousSubjectRef.current !== selectedSubject

    if (subjectChanged && !isHydratingRef.current) {
      setValue('topics', [])
      setValue('sub_topics', [])
    }

    previousSubjectRef.current = selectedSubject
    return () => {
      active = false
    }
  }, [selectedSubject, setValue])

  useEffect(() => {
    if (!selectedTopics.length) {
      setSubTopics([])
      return
    }
    subjectsApi.getSubTopicsByTopics(selectedTopics).then((res) => setSubTopics(res.data.data))
  }, [selectedTopics])

  useEffect(() => {
    if (!isEdit || !id || subjects.length === 0) return
    if (loadedTestIdRef.current === id) return

    const loadTestForEdit = async () => {
      isHydratingRef.current = true
      setHydrating(true)
      try {
        const testRes = await testsApi.getById(id)
        const test = testRes.data.data
        const subjectId = resolveSubjectId(test, subjects)

        let topicIds: string[] = []
        let subTopicIds: string[] = []
        let loadedTopics: Topic[] = []
        let loadedSubTopics: SubTopic[] = []

        if (subjectId) {
          const topicsRes = await subjectsApi.getTopics(subjectId)
          loadedTopics = topicsRes.data.data
          setTopics(loadedTopics)
          topicIds = mapTopicIds(test, loadedTopics)

          if (topicIds.length > 0) {
            const subTopicsRes = await subjectsApi.getSubTopicsByTopics(topicIds)
            loadedSubTopics = subTopicsRes.data.data
            setSubTopics(loadedSubTopics)
            subTopicIds = mapSubTopicIds(test, loadedSubTopics)
          }
        }

        const formValues = testToFormValues(test, subjectId, topicIds, subTopicIds)
        reset(formValues)
        setTopics(loadedTopics)
        setSubTopics(loadedSubTopics)
        previousSubjectRef.current = subjectId
        loadedTestIdRef.current = id
      } catch {
        alert('Failed to load test details')
      } finally {
        isHydratingRef.current = false
        setHydrating(false)
      }
    }

    void loadTestForEdit()
  }, [id, isEdit, subjects, reset])

  useEffect(() => {
    loadedTestIdRef.current = null
    previousSubjectRef.current = ''
  }, [id])

  const saveTest = async (data: TestForm, asDraft: boolean) => {
    setLoading(true)
    try {
      const payload = {
        ...data,
        ...(asDraft ? { status: 'draft' as const } : {}),
      }

      if (isEdit && id) {
        await testsApi.update(id, payload)
        setCurrentTestId(id)
        navigate(`/tests/${id}/questions`)
      } else {
        const res = await testsApi.create(payload)
        const testId = res.data.data.id
        setCurrentTestId(testId)
        navigate(`/tests/${testId}/questions`)
      }
    } catch {
      alert('Failed to save test. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <PageSection
        breadcrumbs={[
          { label: 'Test Creation', to: '/' },
          { label: 'Create Test' },
          { label: isEdit ? 'Edit Test' : 'Chapter Wise' },
        ]}
      />

      <PageContent>
        {hydrating && (
          <div className="py-3 text-sm text-text-subtle">Loading test details...</div>
        )}

        <form className="flex flex-col gap-[50px] max-w-[1152px] w-full">
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <Controller
              name="type"
              control={control}
              render={({ field }) => (
                <TestTypeTabs value={field.value} onChange={field.onChange} />
              )}
            />
            <Controller
              name="hidden_from_moderator"
              control={control}
              render={({ field }) => (
                <Toggle
                  label="Hide from Moderator"
                  checked={field.value ?? false}
                  onChange={field.onChange}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[50px]">
            <Controller
              name="subject"
              control={control}
              render={({ field }) => (
                <Select
                  label="Subject"
                  options={subjects.map((s) => ({ value: s.id, label: s.name }))}
                  error={errors.subject?.message}
                  {...field}
                />
              )}
            />
            <Controller
              name="name"
              control={control}
              render={({ field }) => (
                <Input
                  label="Name of Test"
                  placeholder="Enter name of Test"
                  error={errors.name?.message}
                  {...field}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[50px]">
            <Controller
              name="topics"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  label="Topic"
                  options={topics.map((t) => ({ value: t.id, label: t.name }))}
                  selected={field.value ?? []}
                  onChange={field.onChange}
                  error={errors.topics?.message}
                  disabled={!selectedSubject}
                />
              )}
            />
            <Controller
              name="sub_topics"
              control={control}
              render={({ field }) => (
                <MultiSelect
                  label="Sub Topic"
                  options={subTopics.map((st) => ({ value: st.id, label: st.name }))}
                  selected={field.value ?? []}
                  onChange={field.onChange}
                  disabled={!selectedTopics.length}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[50px]">
            <Controller
              name="total_time"
              control={control}
              render={({ field }) => (
                <NumberInput
                  label="Duration (Minutes)"
                  placeholder="Enter the time"
                  error={errors.total_time?.message}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
            <div className="flex flex-col gap-[15px]">
              <label className="text-base font-medium text-text-medium">Test Difficulty Level</label>
              <Controller
                name="difficulty"
                control={control}
                render={({ field }) => (
                  <div className="flex justify-between max-w-[510px] pt-2">
                    {DIFFICULTIES.map((d) => (
                      <label key={d.value} className="flex items-center gap-2.5 cursor-pointer">
                        <input
                          type="radio"
                          value={d.value}
                          checked={field.value === d.value}
                          onChange={() => field.onChange(d.value)}
                          className="w-6 h-6 accent-brand-primary"
                        />
                        <span className="text-base">{d.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              />
            </div>
          </div>

          <div>
            <p className="text-base font-medium text-text-medium mb-[30px]">Marking Scheme:</p>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-[50px]">
              <div className="grid grid-cols-3 gap-5">
                <Controller
                  name="wrong_marks"
                  control={control}
                  render={({ field }) => (
                    <NumberInput label="Wrong Answer" value={field.value} onChange={field.onChange} />
                  )}
                />
                <Controller
                  name="unattempt_marks"
                  control={control}
                  render={({ field }) => (
                    <NumberInput label="Unattempted" value={field.value} onChange={field.onChange} />
                  )}
                />
                <Controller
                  name="correct_marks"
                  control={control}
                  render={({ field }) => (
                    <NumberInput label="Correct Answer" value={field.value} onChange={field.onChange} />
                  )}
                />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <Controller
                  name="total_questions"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      label="No of Questions"
                      placeholder="Ex: 50"
                      error={errors.total_questions?.message}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
                <Controller
                  name="total_marks"
                  control={control}
                  render={({ field }) => (
                    <NumberInput
                      label="Total Marks"
                      placeholder="Ex: 250 Marks"
                      error={errors.total_marks?.message}
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </div>
            </div>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
            <Button type="button" variant="cancel" onClick={() => navigate('/')}>
              Cancel
            </Button>
            <Button
              type="button"
              variant="outline"
              className="!w-auto !min-w-[140px]"
              onClick={handleSubmit((d) => saveTest(d, true))}
              loading={loading}
              disabled={hydrating}
            >
              Save as Draft
            </Button>
            <Button
              type="button"
              onClick={handleSubmit((d) => saveTest(d, false))}
              loading={loading}
              disabled={hydrating}
            >
              Next
            </Button>
          </div>
        </form>
      </PageContent>
    </div>
  )
}
