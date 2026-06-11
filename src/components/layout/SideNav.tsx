import { X } from 'lucide-react'
import { NavLink, useLocation } from 'react-router-dom'
import clsx from 'clsx'
import { Logo } from '../ui/Logo'
import { NavIcon } from '../icons/NavIcon'
import { SidebarGuide } from './SidebarGuide'
import {
  NAV_CREATE_TEST_ACTIVE_ICON,
  NAV_CREATE_TEST_ICON,
  NAV_DASHBOARD_ICON,
  NAV_TEST_TRACKING_ACTIVE_ICON,
  NAV_TEST_TRACKING_ICON,
} from '../../assets/images'

const navItems = [
  {
    to: '/',
    label: 'Dashboard',
    icon: NAV_DASHBOARD_ICON,
    match: (path: string) => path === '/',
  },
  {
    to: '/tests/new',
    label: 'Test Creation',
    icon: NAV_CREATE_TEST_ICON,
    activeIcon: NAV_CREATE_TEST_ACTIVE_ICON,
    match: (path: string) => path.startsWith('/tests'),
  },
  {
    to: '/tracking',
    label: 'Test Tracking',
    icon: NAV_TEST_TRACKING_ICON,
    activeIcon: NAV_TEST_TRACKING_ACTIVE_ICON,
    match: (path: string) => path === '/tracking',
  },
]

interface SideNavProps {
  open?: boolean
  onClose?: () => void
}

export function SideNav({ open = false, onClose }: SideNavProps) {
  const { pathname } = useLocation()

  return (
    <>
      {open && (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={clsx(
          'fixed inset-y-0 left-0 z-50 w-[240px] bg-white border-r border-border-light transition-transform duration-200 flex flex-col',
          'lg:static lg:translate-x-0 lg:shrink-0 lg:min-h-screen',
          open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0',
        )}
      >
        <div className="h-[110px] shrink-0 relative">
          <Logo className="absolute left-[22px] top-[23px] h-[41px] w-[169px]" />
          <button
            type="button"
            aria-label="Close menu"
            className="lg:hidden absolute right-4 top-4 p-2 rounded-lg hover:bg-gray-100 text-text-subtle"
            onClick={onClose}
          >
            <X size={20} />
          </button>
        </div>

        <nav className="flex flex-col items-center gap-[5px] shrink-0">
          {navItems.map(({ to, label, icon, activeIcon, match }) => {
            const isActive = match(pathname)
            const content = (
              <span className="flex items-center gap-[9px] w-full">
                <NavIcon src={icon} activeSrc={activeIcon} active={isActive} />
                <span className="text-base font-medium leading-6 whitespace-nowrap">{label}</span>
              </span>
            )

            const itemClass = clsx(
              'w-[231px] h-[46px] flex items-center px-5 py-2.5 rounded-lg transition-colors box-border',
              isActive
                ? 'bg-brand-semi-white text-brand-logo border-l-[5px] border-brand-logo'
                : 'text-text-subtle hover:bg-gray-50 border-l-[5px] border-transparent',
            )

            return (
              <NavLink key={label} to={to} onClick={onClose} className={itemClass}>
                {content}
              </NavLink>
            )
          })}
        </nav>

        <div className="mt-auto py-5 hidden lg:block">
          <SidebarGuide />
        </div>

        <div className="mt-4 px-4 pb-5 lg:hidden">
          <SidebarGuide />
        </div>
      </aside>
    </>
  )
}
