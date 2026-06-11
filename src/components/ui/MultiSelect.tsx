import clsx from 'clsx'
import { ChevronDown, X } from 'lucide-react'

interface MultiSelectProps {
  label?: string
  options: { value: string; label: string }[]
  selected: string[]
  onChange: (selected: string[]) => void
  placeholder?: string
  error?: string
  disabled?: boolean
}

export function MultiSelect({
  label,
  options,
  selected,
  onChange,
  placeholder = 'Choose from Drop-down',
  error,
  disabled,
}: MultiSelectProps) {
  const toggle = (value: string) => {
    if (selected.includes(value)) {
      onChange(selected.filter((v) => v !== value))
    } else {
      onChange([...selected, value])
    }
  }

  return (
    <div className="flex flex-col gap-[15px] w-full">
      {label && <label className="text-base font-medium text-text-medium">{label}</label>}
      <div className="relative">
        <div
          className={clsx(
            'min-h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white px-4 py-2.5 flex flex-wrap items-center gap-1.5',
            error && 'border-red-400',
            disabled && 'opacity-50 cursor-not-allowed bg-gray-50',
          )}
        >
          {selected.map((id) => {
            const opt = options.find((o) => o.value === id)
            return (
              <span
                key={id}
                className="inline-flex items-center gap-1 bg-yellow-100 text-yellow-800 text-xs font-medium px-2 py-1 rounded-full"
              >
                {opt?.label}
                {!disabled && (
                  <button type="button" onClick={() => toggle(id)} className="hover:text-yellow-900">
                    <X size={12} />
                  </button>
                )}
              </span>
            )
          })}
          {!disabled && (
            <select
              className="flex-1 min-w-[120px] text-base text-text-disabled bg-transparent outline-none cursor-pointer appearance-none"
              value=""
              onChange={(e) => e.target.value && toggle(e.target.value)}
            >
              <option value="">{selected.length ? '' : placeholder}</option>
              {options
                .filter((o) => !selected.includes(o.value))
                .map((opt) => (
                  <option key={opt.value} value={opt.value} className="text-text-medium">
                    {opt.label}
                  </option>
                ))}
            </select>
          )}
        </div>
        <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none" />
      </div>
      {error && <p className="text-sm text-red-500 -mt-2">{error}</p>}
    </div>
  )
}
