import type { Subject, SubTopic, Test, Topic } from '../types'
import type { TestDifficulty, TestType } from '../types'

export interface TestFormValues {
  name: string
  subject: string
  type: TestType
  topics: string[]
  sub_topics: string[]
  difficulty: TestDifficulty
  total_time: number
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  total_questions: number
  total_marks: number
  hidden_from_moderator: boolean
}

function toNumber(value: unknown, fallback = 0): number {
  const parsed = Number(value)
  return Number.isFinite(parsed) ? parsed : fallback
}

export function resolveSubjectId(test: Test, subjects: Subject[]): string {
  const match = subjects.find((s) => s.name === test.subject || s.id === test.subject)
  return match?.id ?? ''
}

export function mapTopicIds(test: Test, topics: Topic[]): string[] {
  return (test.topics ?? [])
    .map((name) => topics.find((t) => t.name === name || t.id === name)?.id)
    .filter((id): id is string => Boolean(id))
}

export function mapSubTopicIds(test: Test, subTopics: SubTopic[]): string[] {
  return (test.sub_topics ?? [])
    .map((name) => subTopics.find((st) => st.name === name || st.id === name)?.id)
    .filter((id): id is string => Boolean(id))
}

export function testToFormValues(
  test: Test,
  subjectId: string,
  topicIds: string[],
  subTopicIds: string[],
): TestFormValues {
  return {
    name: test.name ?? '',
    type: test.type,
    subject: subjectId,
    topics: topicIds,
    sub_topics: subTopicIds,
    difficulty: test.difficulty,
    total_time: toNumber(test.total_time),
    correct_marks: toNumber(test.correct_marks, 5),
    wrong_marks: toNumber(test.wrong_marks, -1),
    unattempt_marks: toNumber(test.unattempt_marks, 0),
    total_questions: toNumber(test.total_questions),
    total_marks: toNumber(test.total_marks),
    hidden_from_moderator: test.hidden_from_moderator ?? false,
  }
}

export const defaultTestFormValues: TestFormValues = {
  name: '',
  subject: '',
  type: 'chapterwise',
  topics: [],
  sub_topics: [],
  difficulty: 'easy',
  total_time: 0,
  correct_marks: 5,
  wrong_marks: -1,
  unattempt_marks: 0,
  total_questions: 0,
  total_marks: 0,
  hidden_from_moderator: false,
}
