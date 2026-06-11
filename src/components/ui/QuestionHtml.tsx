import { stripHtml } from '../../utils/media'

interface QuestionHtmlProps {
  content: string
  className?: string
}

export function QuestionHtml({ content, className = '' }: QuestionHtmlProps) {
  const plain = stripHtml(content)
  const hasHtml = content.includes('<') && content !== plain

  if (!hasHtml) {
    return <p className={className}>{content}</p>
  }

  return (
    <div
      className={`prose prose-sm max-w-none [&_ul]:list-disc [&_ol]:list-decimal ${className}`}
      dangerouslySetInnerHTML={{ __html: content }}
    />
  )
}
