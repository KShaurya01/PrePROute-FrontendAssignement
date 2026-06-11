import clsx from 'clsx'
import type { ButtonHTMLAttributes } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'cancel' | 'outline' | 'danger' | 'ghost' | 'publish'
  size?: 'sm' | 'md' | 'lg'
  loading?: boolean
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className,
  children,
  disabled,
  ...props
}: ButtonProps) {
  return (
    <button
      className={clsx(
        'inline-flex items-center justify-center font-medium rounded-lg transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed',
        {
          'bg-[#7489ff] text-[#fafafa] hover:bg-[#5988ef]': variant === 'primary',
          'bg-white text-brand-logo border border-brand-light hover:bg-brand-semi-white':
            variant === 'secondary',
          'bg-brand-semi-white text-brand-logo hover:bg-[#eef2ff]': variant === 'cancel',
          'bg-transparent text-brand-logo border border-brand-light hover:bg-blue-50':
            variant === 'outline',
          'bg-[#ff7f7f] text-white border border-[#ff7f7f] hover:bg-[#ff6b6b]':
            variant === 'danger',
          'bg-transparent text-text-subtle hover:bg-gray-100': variant === 'ghost',
          'bg-[#7489ff] text-white hover:bg-[#5988ef]': variant === 'publish',
          'h-10 px-4 text-sm': size === 'sm',
          'h-12 px-5 text-base min-w-[120px]': size === 'md',
          'h-12 px-5 text-base w-full': size === 'lg',
        },
        (variant === 'primary' || variant === 'cancel' || variant === 'publish') && size === 'md' && 'w-40',
        className,
      )}
      disabled={disabled || loading}
      {...props}
    >
      {loading ? 'Please wait...' : children}
    </button>
  )
}
