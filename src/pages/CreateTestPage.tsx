import { useEffect, useState } from 'react'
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

export function CreateTestPage() {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()
  const setCurrentTestId = useTestStore((s) => s.setCurrentTestId)

  const [subjects, setSubjects] = useState<Subject[]>([])
  const [topics, setTopics] = useState<Topic[]>([])
  const [subTopics, setSubTopics] = useState<SubTopic[]>([])
  const [loading, setLoading] = useState(false)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<TestForm>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      type: 'chapterwise',
      correct_marks: 5,
      wrong_marks: -1,
      unattempt_marks: 0,
      difficulty: 'easy',
      topics: [],
      sub_topics: [],
      hidden_from_moderator: false,
    },
  })

  const selectedSubject = watch('subject')
  const selectedTopics = watch('topics')

  useEffect(() => {
    subjectsApi.getAll().then((res) => setSubjects(res.data.data))
  }, [])

  useEffect(() => {
    if (!selectedSubject) {
      setTopics([])
      return
    }
    subjectsApi.getTopics(selectedSubject).then((res) => setTopics(res.data.data))
    if (!isEdit) {
      setValue('topics', [])
      setValue('sub_topics', [])
    }
  }, [selectedSubject, isEdit, setValue])

  useEffect(() => {
    if (!selectedTopics.length) {
      setSubTopics([])
      return
    }
    subjectsApi.getSubTopicsByTopics(selectedTopics).then((res) => setSubTopics(res.data.data))
  }, [selectedTopics])

  useEffect(() => {
    if (isEdit && id) {
      testsApi.getById(id).then((res) => {
        const test = res.data.data
        const subjectMatch = subjects.find((s) => s.name === test.subject)
        reset({
          name: test.name,
          type: test.type,
          subject: subjectMatch?.id || '',
          topics: [],
          sub_topics: [],
          difficulty: test.difficulty,
          total_time: test.total_time,
          correct_marks: test.correct_marks,
          wrong_marks: test.wrong_marks,
          unattempt_marks: test.unattempt_marks,
          total_questions: test.total_questions,
          total_marks: test.total_marks,
          hidden_from_moderator: test.hidden_from_moderator ?? false,
        })
      })
    }
  }, [id, isEdit, subjects, reset])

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
            <Input
              label="Name of Test"
              placeholder="Enter name of Test"
              error={errors.name?.message}
              {...register('name')}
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
                  selected={field.value}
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
                  selected={field.value}
                  onChange={field.onChange}
                  disabled={!selectedTopics.length}
                />
              )}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-[50px]">
            <Input
              label="Duration (Minutes)"
              type="number"
              placeholder="Enter the time"
              error={errors.total_time?.message}
              {...register('total_time', { valueAsNumber: true })}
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
                <Input label="Wrong Answer" type="number" {...register('wrong_marks', { valueAsNumber: true })} />
                <Input label="Unattempted" type="number" {...register('unattempt_marks', { valueAsNumber: true })} />
                <Input label="Correct Answer" type="number" {...register('correct_marks', { valueAsNumber: true })} />
              </div>
              <div className="grid grid-cols-2 gap-5">
                <Input
                  label="No of Questions"
                  type="number"
                  placeholder="Ex: 50"
                  error={errors.total_questions?.message}
                  {...register('total_questions', { valueAsNumber: true })}
                />
                <Input
                  label="Total Marks"
                  type="number"
                  placeholder="Ex: 250 Marks"
                  error={errors.total_marks?.message}
                  {...register('total_marks', { valueAsNumber: true })}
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
            >
              Save as Draft
            </Button>
            <Button type="button" onClick={handleSubmit((d) => saveTest(d, false))} loading={loading}>
              Next
            </Button>
          </div>
        </form>
      </PageContent>
    </div>
  )
}
