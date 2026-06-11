import type { BulkQuestionPayload, QuestionFormData, SubTopic, Topic } from '../types'

export function buildBulkQuestionPayload(
  question: QuestionFormData,
  testId: string,
  subject: string,
  topicMap: Map<string, string>,
  subTopicMap: Map<string, string>,
): BulkQuestionPayload {
  const payload: BulkQuestionPayload = {
    type: 'mcq',
    question: question.question,
    option1: question.option1,
    option2: question.option2,
    option3: question.option3,
    option4: question.option4,
    correct_option: question.correct_option,
    test_id: testId,
    subject,
  }

  if (question.explanation?.trim()) payload.explanation = question.explanation.trim()
  if (question.difficulty) payload.difficulty = question.difficulty
  if (question.media_url?.trim()) payload.media_url = question.media_url.trim()

  if (question.topic_id) {
    const topicName = topicMap.get(question.topic_id)
    if (topicName) payload.topic = topicName
  }

  if (question.sub_topic_id) {
    const subTopicName = subTopicMap.get(question.sub_topic_id)
    if (subTopicName) payload.sub_topic = subTopicName
  }

  return payload
}

export function buildTopicMap(topics: Topic[]): Map<string, string> {
  return new Map(topics.map((topic) => [topic.id, topic.name]))
}

export function buildSubTopicMap(subTopics: SubTopic[]): Map<string, string> {
  return new Map(subTopics.map((subTopic) => [subTopic.id, subTopic.name]))
}

export function resolveTopicId(topicName: string | undefined, topics: Topic[]): string | undefined {
  if (!topicName) return undefined
  return topics.find((topic) => topic.name === topicName)?.id
}

export function resolveSubTopicId(
  subTopicName: string | undefined,
  subTopics: SubTopic[],
): string | undefined {
  if (!subTopicName) return undefined
  return subTopics.find((subTopic) => subTopic.name === subTopicName)?.id
}
