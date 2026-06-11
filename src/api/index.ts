import { apiClient } from './client'
import type {
  ApiResponse,
  CreateTestPayload,
  LoginResponse,
  BulkQuestionPayload,
  Question,
  Subject,
  SubTopic,
  Test,
  Topic,
} from '../types'

export const authApi = {
  login: (userId: string, password: string) =>
    apiClient.post<ApiResponse<LoginResponse>>('/auth/login', { userId, password }),
}

export const subjectsApi = {
  getAll: () => apiClient.get<ApiResponse<Subject[]>>('/subjects'),
  getTopics: (subjectId: string) =>
    apiClient.get<ApiResponse<Topic[]>>(`/topics/subject/${subjectId}`),
  getSubTopics: (topicId: string) =>
    apiClient.get<ApiResponse<SubTopic[]>>(`/sub-topics/topic/${topicId}`),
  getSubTopicsByTopics: (topicIds: string[]) =>
    apiClient.post<ApiResponse<SubTopic[]>>('/sub-topics/multi-topics', { topicIds }),
}

export const testsApi = {
  getAll: () => apiClient.get<ApiResponse<Test[]>>('/tests'),
  getById: (id: string) => apiClient.get<ApiResponse<Test>>(`/tests/${id}`),
  create: (payload: CreateTestPayload) =>
    apiClient.post<ApiResponse<Test>>('/tests', payload),
  update: (
    id: string,
    payload: Partial<CreateTestPayload> & {
      questions?: string[]
      status?: string | null
      expiry_date?: string
      scheduled_date?: string
    },
  ) =>
    apiClient.put<ApiResponse<Test>>(`/tests/${id}`, payload),
  delete: (id: string) => apiClient.delete<ApiResponse<null>>(`/tests/${id}`),
  publish: (id: string) => apiClient.put<ApiResponse<Test>>(`/tests/${id}`, { status: 'live' }),
}

export const questionsApi = {
  bulkCreate: (questions: BulkQuestionPayload[]) =>
    apiClient.post<ApiResponse<Question[]>>('/questions/bulk', { questions }),
  fetchBulk: (questionIds: string[]) =>
    apiClient.post<ApiResponse<Question[]>>('/questions/fetchBulk', { question_ids: questionIds }),
}
