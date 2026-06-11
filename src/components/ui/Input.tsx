import clsx from 'clsx'
import type { InputHTMLAttributes } from 'react'
import { forwardRef } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, className, id, ...props }, ref) => {
    const inputId = id || label?.toLowerCase().replace(/\s+/g, '-')
    return (
      <div className="flex flex-col gap-[15px] w-full">
        {label && (
          <label htmlFor={inputId} className="text-base font-medium text-text-medium">
            {label}
          </label>
        )}
        <input
          ref={ref}
          id={inputId}
          className={clsx(
            'h-12 w-full rounded-lg border-[0.5px] border-border-strong bg-white px-4 text-base font-medium text-text-medium placeholder:text-text-disabled placeholder:font-medium outline-none focus:border-brand-primary focus:ring-1 focus:ring-brand-primary',
            error && 'border-red-400 focus:border-red-400 focus:ring-red-400',
            className,
          )}
          {...props}
        />
        {error && <p className="text-sm text-red-500 -mt-2">{error}</p>}
      </div>
    )
  },
)

Input.displayName = 'Input'
