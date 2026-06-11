import type { CorrectOption, QuestionFormData, TestDifficulty } from '../types'

const CORRECT_OPTION_MAP: Record<string, CorrectOption> = {
  '1': 'option1',
  '2': 'option2',
  '3': 'option3',
  '4': 'option4',
  a: 'option1',
  b: 'option2',
  c: 'option3',
  d: 'option4',
  option1: 'option1',
  option2: 'option2',
  option3: 'option3',
  option4: 'option4',
}

function parseCsvRow(line: string): string[] {
  const values: string[] = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i]
    const next = line[i + 1]

    if (char === '"' && inQuotes && next === '"') {
      current += '"'
      i += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
      continue
    }

    if (char === ',' && !inQuotes) {
      values.push(current.trim())
      current = ''
      continue
    }

    current += char
  }

  values.push(current.trim())
  return values
}

function normalizeDifficulty(value: string | undefined): TestDifficulty | undefined {
  const normalized = value?.trim().toLowerCase()
  if (normalized === 'easy' || normalized === 'medium' || normalized === 'hard') {
    return normalized
  }
  return undefined
}

function normalizeCorrectOption(value: string): CorrectOption {
  const key = value.trim().toLowerCase()
  return CORRECT_OPTION_MAP[key] ?? 'option1'
}

export function parseQuestionsCsv(text: string): QuestionFormData[] {
  const lines = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)

  if (lines.length === 0) return []

  const firstRow = parseCsvRow(lines[0]).map((cell) => cell.toLowerCase())
  const hasHeader = firstRow.includes('question') || firstRow.includes('option1')
  const dataLines = hasHeader ? lines.slice(1) : lines

  const questions: QuestionFormData[] = []

  for (const line of dataLines) {
    const cells = parseCsvRow(line)
    if (cells.length < 6) continue

    const [
      question,
      option1,
      option2,
      option3,
      option4,
      correctOption,
      explanation = '',
      difficulty = '',
      mediaUrl = '',
    ] = cells

    if (!question || !option1 || !option2 || !option3 || !option4) continue

    questions.push({
      question,
      option1,
      option2,
      option3,
      option4,
      correct_option: normalizeCorrectOption(correctOption),
      explanation: explanation || undefined,
      difficulty: normalizeDifficulty(difficulty),
      media_url: mediaUrl || undefined,
    })
  }

  return questions
}

export const CSV_TEMPLATE = `question,option1,option2,option3,option4,correct_option,explanation,difficulty,media_url
"What is 2 + 2?","3","4","5","6","2","Basic addition","easy",
"Capital of India?","Mumbai","Delhi","Kolkata","Chennai","B","Delhi is the capital","medium",`
