export interface ApiResponse<T> {
  status: string
  message: string
  data: T
}

export interface User {
  id: string
  userId: string
  name: string
  role: string
  subrole: string
  phone: string
}

export interface LoginResponse {
  token: string
  user: User
}

export interface Subject {
  id: string
  name: string
}

export interface Topic {
  id: string
  name: string
  subject_id: string
}

export interface SubTopic {
  id: string
  name: string
  topic_id: string
}

export type TestStatus = 'draft' | 'live' | null
export type TestDifficulty = 'easy' | 'medium' | 'hard'
export type TestType = 'practice' | 'mock' | 'pyq' | 'chapterwise'

export interface Test {
  id: string
  name: string
  type: TestType
  subject: string
  topics: string[]
  sub_topics: string[]
  questions: string[] | null
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  difficulty: TestDifficulty
  total_marks: number
  total_time: number
  total_questions: number
  status: TestStatus
  hidden_from_moderator?: boolean | null
  expiry_date?: string | null
  scheduled_date?: string | null
  created_at: string
  updated_at: string | null
}

export interface CreateTestPayload {
  name: string
  type: TestType
  subject: string
  topics: string[]
  sub_topics: string[]
  correct_marks: number
  wrong_marks: number
  unattempt_marks: number
  difficulty: TestDifficulty
  total_time: number
  total_marks: number
  total_questions: number
  status?: TestStatus
  hidden_from_moderator?: boolean
}

export type CorrectOption = 'option1' | 'option2' | 'option3' | 'option4'

export interface Question {
  id?: string
  type: 'mcq'
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  explanation?: string
  difficulty?: TestDifficulty
  subject?: string
  topic?: string
  sub_topic?: string
  topic_id?: string
  sub_topic_id?: string
  media_url?: string
  test_id?: string
}

export interface BulkQuestionPayload {
  type: 'mcq'
  question: string
  option1: string
  option2: string
  option3: string
  option4: string
  correct_option: CorrectOption
  test_id: string
  subject: string
  explanation?: string
  difficulty?: TestDifficulty
  topic?: string
  sub_topic?: string
  media_url?: string
}

export interface QuestionFormData extends Omit<Question, 'type' | 'test_id'> {
  id?: string
}
