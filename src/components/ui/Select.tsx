import clsx from 'clsx'
import { ChevronDown } from 'lucide-react'
import type { SelectHTMLAttributes } from 'react'
import { forwardRef } from 'react'

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  options: { value: string; label: string }[]
  placeholder?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, options, placeholder = 'Choose from Drop-down', className, id, ...props }, ref) => {
    const selectId = id || label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-[15px] w-full">
        {label && (
          <label htmlFor={selectId} className="text-base font-medium text-text-medium">
            {label}
          </label>
        )}
        <div className="relative">
          <select
            ref={ref}
            id={selectId}
            className={clsx(
              'h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white px-4 pr-10 text-base font-medium text-text-medium outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary appearance-none cursor-pointer',
              !props.value && 'text-text-disabled',
              error && 'border-red-400',
              className,
            )}
            {...props}
          >
            <option value="" disabled>
              {placeholder}
            </option>
            {options.map((opt) => (
              <option key={opt.value} value={opt.value} className="text-text-medium">
                {opt.label}
              </option>
            ))}
          </select>
          <ChevronDown size={18} className="absolute right-3 top-1/2 -translate-y-1/2 text-text-subtle pointer-events-none" />
        </div>
        {error && <p className="text-sm text-red-500 -mt-2">{error}</p>}
      </div>
    )
  },
)

Select.displayName = 'Select'
