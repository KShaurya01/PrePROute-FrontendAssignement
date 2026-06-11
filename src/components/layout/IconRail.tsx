import { NavLink } from 'react-router-dom'
import clsx from 'clsx'
import { NavIcon } from '../icons/NavIcon'
import {
  RAIL_ADMIN_ICON,
  RAIL_APPROVALS_ICON,
  RAIL_BADGES_ICON,
  RAIL_CREATE_TEST_ACTIVE_ICON,
  RAIL_CREATE_TEST_ICON,
  RAIL_DASHBOARD_ICON,
  RAIL_NOTIFICATIONS_ICON,
  RAIL_PAYMENTS_ICON,
  RAIL_RESOURCES_ICON,
  RAIL_ROLES_ICON,
  RAIL_SETTINGS_ICON,
  RAIL_SUBSCRIPTIONS_ICON,
  RAIL_SUPPORT_ICON,
  RAIL_USERS_ICON,
} from '../../assets/images'

const railItems: {
  to: string
  icon: string
  activeIcon?: string
  label: string
  match?: (path: string) => boolean
}[] = [
  { to: '/', icon: RAIL_DASHBOARD_ICON, label: 'Dashboard' },
  {
    to: '/tests/new',
    icon: RAIL_CREATE_TEST_ICON,
    activeIcon: RAIL_CREATE_TEST_ACTIVE_ICON,
    label: 'Test Creation',
    match: (p) => p.startsWith('/tests'),
  },
  { to: '#', icon: RAIL_APPROVALS_ICON, label: 'Approvals' },
  { to: '#', icon: RAIL_RESOURCES_ICON, label: 'Resources' },
  { to: '#', icon: RAIL_USERS_ICON, label: 'Users' },
  { to: '#', icon: RAIL_ADMIN_ICON, label: 'Admin' },
  { to: '#', icon: RAIL_ROLES_ICON, label: 'Roles' },
  { to: '#', icon: RAIL_SUBSCRIPTIONS_ICON, label: 'Subscriptions' },
  { to: '#', icon: RAIL_PAYMENTS_ICON, label: 'Payments' },
  { to: '#', icon: RAIL_BADGES_ICON, label: 'Badges' },
  { to: '#', icon: RAIL_SUPPORT_ICON, label: 'Support' },
  { to: '#', icon: RAIL_NOTIFICATIONS_ICON, label: 'Notifications' },
  { to: '#', icon: RAIL_SETTINGS_ICON, label: 'Settings' },
]

interface IconRailProps {
  className?: string
  pathname: string
  offsetTop?: boolean
}

function RailButton({
  icon,
  activeIcon,
  isActive,
}: {
  icon: string
  activeIcon?: string
  isActive: boolean
}) {
  return (
    <span
      className={clsx(
        'w-10 h-10 flex items-center justify-center shrink-0 rounded-lg',
        isActive ? 'bg-brand-semi-white' : 'bg-white hover:bg-gray-50',
      )}
    >
      <NavIcon src={icon} activeSrc={activeIcon} active={isActive} />
    </span>
  )
}

export function IconRail({ className, pathname, offsetTop = false }: IconRailProps) {
  return (
    <div
      className={clsx(
        'w-[46px] border-r border-border-light bg-white flex flex-col items-center py-0.5 shrink-0 overflow-y-auto',
        offsetTop && 'pt-[160px]',
        className,
      )}
    >
      {railItems.map(({ to, icon, activeIcon, label, match }) => {
        const isActive = match ? match(pathname) : pathname === to

        if (to === '#') {
          return (
            <button key={label} type="button" title={label} className="p-0 border-0 bg-transparent cursor-pointer">
              <RailButton icon={icon} activeIcon={activeIcon} isActive={isActive} />
            </button>
          )
        }

        return (
          <NavLink key={label} to={to} title={label}>
            <RailButton icon={icon} activeIcon={activeIcon} isActive={isActive} />
          </NavLink>
        )
      })}
    </div>
  )
}
