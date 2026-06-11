import { create } from 'zustand'
import type { QuestionFormData } from '../types'

interface TestFlowState {
  currentTestId: string | null
  draftQuestions: QuestionFormData[]
  sidebarQuestionTotal: number
  activeQuestionIndex: number
  selectQuestion: ((index: number) => void) | null
  setCurrentTestId: (id: string | null) => void
  setDraftQuestions: (questions: QuestionFormData[]) => void
  addQuestion: (question: QuestionFormData) => void
  addQuestions: (questions: QuestionFormData[]) => void
  updateQuestion: (index: number, question: QuestionFormData) => void
  removeQuestion: (index: number) => void
  setActiveQuestionIndex: (index: number) => void
  setSidebarQuestionTotal: (total: number) => void
  registerSelectQuestion: (handler: (index: number) => void) => void
  unregisterSelectQuestion: () => void
  reset: () => void
}

export const useTestStore = create<TestFlowState>((set) => ({
  currentTestId: null,
  draftQuestions: [],
  sidebarQuestionTotal: 50,
  activeQuestionIndex: 0,
  selectQuestion: null,
  setCurrentTestId: (id) => set({ currentTestId: id }),
  setDraftQuestions: (questions) => set({ draftQuestions: questions }),
  addQuestion: (question) =>
    set((state) => ({ draftQuestions: [...state.draftQuestions, question] })),
  addQuestions: (questions) =>
    set((state) => ({ draftQuestions: [...state.draftQuestions, ...questions] })),
  updateQuestion: (index, question) =>
    set((state) => ({
      draftQuestions: state.draftQuestions.map((q, i) => (i === index ? question : q)),
    })),
  removeQuestion: (index) =>
    set((state) => ({
      draftQuestions: state.draftQuestions.filter((_, i) => i !== index),
    })),
  setActiveQuestionIndex: (index) => set({ activeQuestionIndex: index }),
  setSidebarQuestionTotal: (total) => set({ sidebarQuestionTotal: total }),
  registerSelectQuestion: (handler) => set({ selectQuestion: handler }),
  unregisterSelectQuestion: () => set({ selectQuestion: null }),
  reset: () =>
    set({
      currentTestId: null,
      draftQuestions: [],
      activeQuestionIndex: 0,
      sidebarQuestionTotal: 50,
      selectQuestion: null,
    }),
}))
