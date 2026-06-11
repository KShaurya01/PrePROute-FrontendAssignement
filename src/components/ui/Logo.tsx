import { LOGO_URL } from '../../assets/images'

export function Logo({ className = 'h-[33px] w-[135px]' }: { className?: string }) {
  return <img src={LOGO_URL} alt="PrepRoute" className={className} />
}
