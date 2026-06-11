import { useEffect, useRef, useState } from 'react'
import {
  Bold,
  Italic,
  Underline,
  Link,
  List,
  ListOrdered,
  Image,
  Table,
} from 'lucide-react'
import clsx from 'clsx'
import { readImageAsDataUrl } from '../../utils/media'

type ToolbarAction =
  | 'bold'
  | 'italic'
  | 'underline'
  | 'link'
  | 'unorderedList'
  | 'orderedList'
  | 'table'
  | 'image'

interface RichTextEditorProps {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  error?: string
  onImageUploaded?: (dataUrl: string) => void
}

const TOOLBAR: { action: ToolbarAction; icon: typeof Bold; label: string }[] = [
  { action: 'bold', icon: Bold, label: 'Bold' },
  { action: 'italic', icon: Italic, label: 'Italic' },
  { action: 'underline', icon: Underline, label: 'Underline' },
  { action: 'link', icon: Link, label: 'Insert link' },
  { action: 'unorderedList', icon: List, label: 'Bullet list' },
  { action: 'orderedList', icon: ListOrdered, label: 'Numbered list' },
  { action: 'table', icon: Table, label: 'Insert table' },
  { action: 'image', icon: Image, label: 'Insert image' },
]

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Enter question text...',
  error,
  onImageUploaded,
}: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const [isEmpty, setIsEmpty] = useState(!value)

  useEffect(() => {
    if (!editorRef.current) return
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value
    }
    setIsEmpty(!editorRef.current.textContent?.trim())
  }, [value])

  const syncValue = () => {
    const html = editorRef.current?.innerHTML ?? ''
    onChange(html)
    setIsEmpty(!editorRef.current?.textContent?.trim())
  }

  const runCommand = (action: ToolbarAction) => {
    editorRef.current?.focus()

    switch (action) {
      case 'bold':
        document.execCommand('bold')
        break
      case 'italic':
        document.execCommand('italic')
        break
      case 'underline':
        document.execCommand('underline')
        break
      case 'link': {
        const url = window.prompt('Enter link URL')
        if (url) document.execCommand('createLink', false, url)
        break
      }
      case 'unorderedList':
        document.execCommand('insertUnorderedList')
        break
      case 'orderedList':
        document.execCommand('insertOrderedList')
        break
      case 'table':
        document.execCommand(
          'insertHTML',
          false,
          '<table border="1" cellpadding="6" style="border-collapse:collapse;width:100%"><tr><td>Row 1</td><td>Data</td></tr><tr><td>Row 2</td><td>Data</td></tr></table><p><br></p>',
        )
        break
      case 'image':
        fileInputRef.current?.click()
        return
      default:
        break
    }

    syncValue()
  }

  const handleImageFile = async (file: File | undefined) => {
    if (!file) return
    try {
      const dataUrl = await readImageAsDataUrl(file)
      editorRef.current?.focus()
      document.execCommand(
        'insertHTML',
        false,
        `<img src="${dataUrl}" alt="Question image" style="max-width:100%;height:auto;margin:8px 0;" />`,
      )
      onImageUploaded?.(dataUrl)
      syncValue()
    } catch (err) {
      alert(err instanceof Error ? err.message : 'Failed to insert image')
    }
  }

  return (
    <div className="border border-border-light rounded-lg overflow-hidden">
      <div className="flex items-center gap-1 px-3 py-2 border-b border-border-light bg-gray-50 flex-wrap">
        {TOOLBAR.map(({ action, icon: Icon, label }) => (
          <button
            key={action}
            type="button"
            title={label}
            aria-label={label}
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => runCommand(action)}
            className="p-1.5 rounded hover:bg-white text-text-subtle"
          >
            <Icon size={16} />
          </button>
        ))}
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => {
            void handleImageFile(e.target.files?.[0])
            e.target.value = ''
          }}
        />
      </div>

      <div className="relative">
        {isEmpty && (
          <p className="pointer-events-none absolute left-4 top-3 text-base text-text-disabled">
            {placeholder}
          </p>
        )}
        <div
          ref={editorRef}
          contentEditable
          suppressContentEditableWarning
          onInput={syncValue}
          onBlur={syncValue}
          className={clsx(
            'w-full min-h-28 px-4 py-3 text-base outline-none resize-y prose prose-sm max-w-none',
            '[&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5',
          )}
        />
      </div>

      {error && <p className="text-sm text-red-500 px-4 pb-2">{error}</p>}
    </div>
  )
}
