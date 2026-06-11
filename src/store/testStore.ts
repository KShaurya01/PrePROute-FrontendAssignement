import { create } from 'zustand'
import type { QuestionFormData } from '../types'

interface TestFlowState {
  currentTestId: string | null
  draftQuestions: QuestionFormData[]
  setCurrentTestId: (id: string | null) => void
  setDraftQuestions: (questions: QuestionFormData[]) => void
  addQuestion: (question: QuestionFormData) => void
  updateQuestion: (index: number, question: QuestionFormData) => void
  removeQuestion: (index: number) => void
  reset: () => void
}

export const useTestStore = create<TestFlowState>((set) => ({
  currentTestId: null,
  draftQuestions: [],
  setCurrentTestId: (id) => set({ currentTestId: id }),
  setDraftQuestions: (questions) => set({ draftQuestions: questions }),
  addQuestion: (question) =>
    set((state) => ({ draftQuestions: [...state.draftQuestions, question] })),
  updateQuestion: (index, question) =>
    set((state) => ({
      draftQuestions: state.draftQuestions.map((q, i) => (i === index ? question : q)),
    })),
  removeQuestion: (index) =>
    set((state) => ({
      draftQuestions: state.draftQuestions.filter((_, i) => i !== index),
    })),
  reset: () => set({ currentTestId: null, draftQuestions: [] }),
}))
