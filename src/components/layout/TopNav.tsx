import { useEffect, useRef, useState } from 'react'
import { BookOpen, LogOut, Menu } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import clsx from 'clsx'
import { useAuthStore } from '../../store/authStore'
import { TOPNAV_AVATAR_IMG, TOPNAV_BELL_ICON, TOPNAV_DROPDOWN_ICON } from '../../assets/images'

interface TopNavProps {
  onMenuClick?: () => void
}

export function TopNav({ onMenuClick }: TopNavProps) {
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const logout = useAuthStore((s) => s.logout)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (profileRef.current && !profileRef.current.contains(e.target as Node)) {
        setProfileOpen(false)
      }
    }
    if (profileOpen) {
      document.addEventListener('mousedown', handleClickOutside)
    }
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [profileOpen])

  const handleLogout = () => {
    setProfileOpen(false)
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <header className="top-nav h-[72px] lg:h-[92px] bg-white border-b border-border-light flex items-center justify-end px-5 lg:px-[21px] lg:py-5 shrink-0 gap-3">
      <button
        type="button"
        aria-label="Open menu"
        className="lg:hidden absolute left-4 p-2 rounded-lg hover:bg-gray-100 text-text-medium"
        onClick={onMenuClick}
      >
        <Menu size={22} />
      </button>

      <div className="flex items-center gap-5">
        <button
          type="button"
          className="relative w-12 h-12 rounded-full border border-border-medium bg-white flex items-center justify-center shrink-0 hover:bg-gray-50"
        >
          <img src={TOPNAV_BELL_ICON} alt="" className="w-5 h-5 object-contain" />
          <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-green-500 rounded-full border border-white" />
        </button>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            onClick={() => setProfileOpen((open) => !open)}
            aria-expanded={profileOpen}
            aria-haspopup="menu"
            className={clsx(
              'flex items-center gap-2.5 min-w-0 rounded-lg px-1 py-1 transition-colors',
              profileOpen ? 'bg-brand-semi-white' : 'hover:bg-gray-50',
            )}
          >
            <div className="w-12 h-12 rounded-full bg-[#ffd284] border border-[#6366f1] flex items-center justify-center shrink-0 overflow-hidden">
              <img src={TOPNAV_AVATAR_IMG} alt="" className="w-full h-full object-cover" />
            </div>
            <div className="hidden sm:block min-w-0 text-left">
              <p className="text-xl font-semibold leading-[1.5] truncate text-text-medium">
                {user?.name || 'Alex Wando'}
              </p>
              <p className="text-xs leading-[1.5] text-text-medium">Admin</p>
            </div>
            <img
              src={TOPNAV_DROPDOWN_ICON}
              alt=""
              className={clsx(
                'w-6 h-6 hidden sm:block shrink-0 object-contain transition-transform',
                profileOpen && 'rotate-180',
              )}
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+8px)] w-56 bg-white border border-border-light rounded-xl shadow-lg py-2 z-50"
            >
              <div className="px-4 py-3 border-b border-border-light">
                <p className="text-sm font-semibold text-text-medium truncate">
                  {user?.name || 'Alex Wando'}
                </p>
                <p className="text-xs text-text-subtle truncate">{user?.userId || 'Admin'}</p>
              </div>

              <Link
                to="/guide"
                role="menuitem"
                onClick={() => setProfileOpen(false)}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-text-medium hover:bg-brand-semi-white transition-colors"
              >
                <BookOpen size={16} className="text-text-subtle" />
                Application guide
              </Link>

              <button
                type="button"
                role="menuitem"
                onClick={handleLogout}
                className="flex items-center gap-2.5 w-full px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
              >
                <LogOut size={16} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}
