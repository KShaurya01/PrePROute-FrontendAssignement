import clsx from 'clsx'

interface NavIconProps {
  src: string
  activeSrc?: string
  active?: boolean
  className?: string
}

export function NavIcon({ src, activeSrc, active, className }: NavIconProps) {
  return (
    <img
      src={active && activeSrc ? activeSrc : src}
      alt=""
      className={clsx('w-5 h-5 shrink-0 object-contain', className)}
      draggable={false}
    />
  )
}
