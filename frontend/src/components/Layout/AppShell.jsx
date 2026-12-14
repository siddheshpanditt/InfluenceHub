import React, { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  LayoutDashboard,
  Users,
  Shield,
  Megaphone,
  Store,
  Sparkles,
  BarChart3,
  FileEdit,
  MessageSquare,
  FileText,
  CreditCard,
  FileBarChart,
  Settings,
  Bell,
  Search,
  HelpCircle,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
  X,
  LogOut,
  Building2,
  Briefcase,
  ShieldCheck,
  User as UserIcon,
  Calendar as CalendarIcon
} from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { apiCall, API_BASE_URL } from '../../utils/api'
import CommandPalette from '../ds/CommandPalette'

const AppShell = ({ children }) => {
  const location = useLocation()
  const navigate = useNavigate()
  const { user, logout } = useAuth()

  const [collapsed, setCollapsed] = useState(false)
  const [mobileOpen, setMobileOpen] = useState(false)
  const [paletteOpen, setPaletteOpen] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [showProfile, setShowProfile] = useState(false)
  const [showHelp, setShowHelp] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const roleHome = (() => {
    const role = user?.userType
    if (role === 'influencer') return '/influencer-dashboard'
    if (role === 'agency') return '/agency-dashboard'
    if (role === 'admin') return '/admin-dashboard'
    return '/company-dashboard'
  })()

  const navItems = (() => {
    const role = user?.userType || 'company'
    if (role === 'influencer') {
      return [
        { path: roleHome, label: 'Creator Overview', icon: LayoutDashboard },
        { path: '/ai-tools', label: 'Creator AI & Rate Card', icon: Sparkles },
        { path: '/marketplace', label: 'Browse Brand Briefs', icon: Store },
        { path: '/portfolios', label: 'Creator Media Kits', icon: Users },
        { path: '/content-studio', label: 'Deliverable Studio', icon: FileEdit },
        { path: '/messages', label: 'Messages', icon: MessageSquare },
        { path: '/calendar', label: 'Schedule', icon: CalendarIcon },
        { path: '/billing?tab=contracts', matchPath: '/billing', label: 'Contracts', icon: FileText },
        { path: '/billing?tab=invoices', label: 'INR Payouts', icon: CreditCard },
        { path: '/settings', label: 'Settings', icon: Settings }
      ]
    }
    if (role === 'agency') {
      return [
        { path: roleHome, label: 'Agency Overview', icon: LayoutDashboard },
        { path: '/search', label: 'Discover Creators', icon: Users },
        { path: '/setup', label: 'Campaign Studio', icon: Megaphone },
        { path: '/ai-tools', label: 'AI Intelligence', icon: Shield },
        { path: '/copilot', label: 'AI Copilot', icon: Sparkles },
        { path: '/analytics', label: 'Analytics', icon: BarChart3 },
        { path: '/billing?tab=contracts', matchPath: '/billing', label: 'Contracts', icon: FileText },
        { path: '/billing?tab=invoices', label: 'INR Invoices', icon: CreditCard },
        { path: '/reports', label: 'Reports', icon: FileBarChart },
        { path: '/settings', label: 'Settings', icon: Settings }
      ]
    }
    if (role === 'admin') {
      return [
        { path: roleHome, label: 'Admin Console', icon: ShieldCheck },
        { path: '/search', label: 'Verified Creators', icon: Users },
        { path: '/ai-tools', label: 'AI Intelligence', icon: Shield },
        { path: '/analytics', label: 'Analytics', icon: BarChart3 },
        { path: '/reports', label: 'Reports', icon: FileBarChart },
        { path: '/settings', label: 'Settings', icon: Settings }
      ]
    }
    return [
      { path: roleHome, label: 'Brand Overview', icon: LayoutDashboard },
      { path: '/search', label: 'Discover Creators', icon: Users },
      { path: '/ai-tools', label: 'AI Intelligence', icon: Shield },
      { path: '/setup', label: 'Campaign Studio', icon: Megaphone },
      { path: '/marketplace', label: 'Marketplace', icon: Store },
      { path: '/copilot', label: 'AI Copilot', icon: Sparkles },
      { path: '/analytics', label: 'Analytics', icon: BarChart3 },
      { path: '/content-studio', label: 'Content Approvals', icon: FileEdit },
      { path: '/messages', label: 'Messages', icon: MessageSquare },
      { path: '/calendar', label: 'Calendar', icon: CalendarIcon },
      { path: '/billing?tab=contracts', matchPath: '/billing', label: 'Contracts', icon: FileText },
      { path: '/billing?tab=invoices', label: 'INR Billing', icon: CreditCard },
      { path: '/reports', label: 'Reports', icon: FileBarChart },
      { path: '/settings', label: 'Settings', icon: Settings }
    ]
  })()

  useEffect(() => {
    if (!user) return
    apiCall('/notifications')
      .then((res) => {
        if (res.success) {
          setNotifications(res.data || [])
          setUnreadCount(res.unread_count || 0)
        }
      })
      .catch(() => {})

    try {
      const wsBase = API_BASE_URL.replace(/^http/, 'ws').replace(/\/api$/, '')
      const ws = new WebSocket(`${wsBase}/ws/notifications/${user.id}`)
      ws.onmessage = (event) => {
        try {
          const msg = JSON.parse(event.data)
          if (msg.type === 'notification' && msg.data) {
            setNotifications((prev) => [msg.data, ...prev])
            setUnreadCount((c) => c + 1)
          }
        } catch {
          // ignore
        }
      }
      return () => ws.close()
    } catch {
      return undefined
    }
  }, [user?.id])

  const markAllRead = async () => {
    try {
      await apiCall('/notifications/read-all', { method: 'POST' })
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
      setUnreadCount(0)
    } catch {
      // ignore
    }
  }

  const roleBadge = (() => {
    const role = user?.userType
    if (role === 'agency') return { label: 'Agency Workspace', icon: Briefcase }
    if (role === 'admin') return { label: 'Super Admin', icon: ShieldCheck }
    if (role === 'influencer') return { label: 'Creator Portal', icon: UserIcon }
    return { label: user?.company || 'Brand Workspace', icon: Building2 }
  })()

  const RoleIcon = roleBadge.icon

  const SidebarContent = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-white border-r border-zinc-200 select-none">
      {/* Brand + Collapse */}
      <div className="h-16 px-3.5 flex items-center justify-between border-b border-zinc-200/80 shrink-0">
        <Link
          to={roleHome}
          onClick={() => isMobile && setMobileOpen(false)}
          className="flex items-center space-x-2.5 min-w-0"
        >
          <div className="w-8 h-8 rounded-lg bg-zinc-950 text-white flex items-center justify-center font-bold text-sm shrink-0">
            IH
          </div>
          {(!collapsed || isMobile) && (
            <span className="font-semibold text-zinc-950 tracking-tight truncate">InfluenceHub</span>
          )}
        </Link>
        {!isMobile ? (
          <button
            aria-label="Toggle sidebar"
            onClick={() => setCollapsed(!collapsed)}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition-colors"
          >
            {collapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
          </button>
        ) : (
          <button
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="p-1.5 rounded-lg text-zinc-500 hover:bg-zinc-100"
          >
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Workspace indicator */}
      {(!collapsed || isMobile) && (
        <div className="px-3 py-3 border-b border-zinc-100">
          <div className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-zinc-50 border border-zinc-200/80">
            <div className="flex items-center space-x-2 min-w-0">
              <RoleIcon className="w-4 h-4 text-indigo-600 shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 truncate">{roleBadge.label}</p>
                <p className="text-[11px] text-zinc-500 capitalize">{user?.userType || 'company'}</p>
              </div>
            </div>
            <Link
              to="/"
              onClick={() => isMobile && setMobileOpen(false)}
              className="text-[11px] font-medium text-indigo-600 hover:underline shrink-0"
            >
              Home
            </Link>
          </div>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 overflow-y-auto px-2.5 py-3 space-y-0.5">
        {navItems.map((item) => {
          const Icon = item.icon
          const currentFull = location.pathname + location.search
          const isActive =
            currentFull === item.path ||
            (item.path.indexOf('?') === -1 && location.pathname === item.path)
          return (
            <Link
              key={item.label}
              to={item.path}
              title={collapsed && !isMobile ? item.label : undefined}
              onClick={() => isMobile && setMobileOpen(false)}
              className={`flex items-center space-x-3 px-3 py-2 rounded-xl text-sm font-medium transition-all ${
                isActive
                  ? 'bg-zinc-950 text-white shadow-sm'
                  : 'text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100'
              } ${collapsed && !isMobile ? 'justify-center px-2' : ''}`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
            </Link>
          )
        })}
      </nav>

      {/* Sidebar User Footer */}
      <div className="p-3 border-t border-zinc-200/80 shrink-0">
        <div
          className={`flex items-center ${
            collapsed && !isMobile ? 'justify-center' : 'justify-between'
          } gap-2`}
        >
          <Link
            to="/settings"
            onClick={() => isMobile && setMobileOpen(false)}
            className="flex items-center space-x-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-full bg-indigo-600 text-white text-xs font-semibold flex items-center justify-center shrink-0">
              {user?.name?.charAt(0) || 'U'}
            </div>
            {(!collapsed || isMobile) && (
              <div className="min-w-0">
                <p className="text-xs font-semibold text-zinc-900 truncate">{user?.name}</p>
                <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
              </div>
            )}
          </Link>
          {(!collapsed || isMobile) && (
            <button
              aria-label="Sign out"
              onClick={logout}
              className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-zinc-50 flex">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden lg:block sticky top-0 h-screen shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[68px]' : 'w-60'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden bg-zinc-950/40 backdrop-blur-xs flex"
          onClick={() => setMobileOpen(false)}
        >
          <div className="w-72 max-w-[85vw] h-full" onClick={(e) => e.stopPropagation()}>
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main Column */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-40 h-16 bg-white/90 backdrop-blur-md border-b border-zinc-200/80 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center space-x-3 min-w-0">
            <button
              aria-label="Open navigation menu"
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-lg text-zinc-700 hover:bg-zinc-100"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              onClick={() => setPaletteOpen(true)}
              className="flex items-center justify-between gap-3 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/70 border border-zinc-200 text-zinc-500 text-xs sm:text-sm w-44 sm:w-72 transition-colors"
            >
              <span className="flex items-center space-x-2 truncate">
                <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span className="truncate">Search or jump to...</span>
              </span>
              <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-white border border-zinc-200 rounded text-zinc-500">
                ⌘K
              </kbd>
            </button>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            <button
              onClick={() => navigate('/copilot')}
              className="hidden sm:inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 hover:bg-indigo-100 text-xs font-medium transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>AI Copilot</span>
            </button>

            <button
              aria-label="Help Center"
              onClick={() => setShowHelp(true)}
              className="p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                aria-label="Notifications"
                onClick={() => {
                  setShowNotifs(!showNotifs)
                  setShowProfile(false)
                }}
                className="relative p-2 rounded-lg text-zinc-500 hover:text-zinc-900 hover:bg-zinc-100 transition-colors"
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-3.5 h-3.5 rounded-full bg-indigo-600 text-white text-[9px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
              {showNotifs && (
                <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-zinc-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-zinc-100 flex items-center justify-between">
                    <span className="font-semibold text-xs text-zinc-900">Notifications</span>
                    <button onClick={markAllRead} className="text-xs text-indigo-600 hover:underline">
                      Mark all read
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-zinc-100">
                    {notifications.length === 0 ? (
                      <p className="p-4 text-xs text-zinc-500 text-center">You&apos;re all caught up</p>
                    ) : (
                      notifications.map((n) => (
                        <div key={n.id} className={`p-3 text-xs ${n.read ? 'bg-white' : 'bg-indigo-50/40'}`}>
                          <p className="font-semibold text-zinc-900">{n.title}</p>
                          <p className="text-zinc-600 mt-0.5">{n.message}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Menu */}
            <div className="relative">
              <button
                onClick={() => {
                  setShowProfile(!showProfile)
                  setShowNotifs(false)
                }}
                className="flex items-center space-x-2 px-2.5 py-1.5 rounded-xl border border-zinc-200 bg-white hover:bg-zinc-50 transition-colors"
              >
                <div className="w-6 h-6 rounded-full bg-zinc-900 text-white text-[11px] font-semibold flex items-center justify-center">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <span className="hidden md:inline text-xs font-medium text-zinc-800 max-w-[100px] truncate">
                  {user?.name}
                </span>
              </button>
              {showProfile && (
                <div className="absolute right-0 top-full mt-2 w-52 bg-white border border-zinc-200 rounded-2xl shadow-xl z-50 overflow-hidden">
                  <div className="p-3 border-b border-zinc-100 bg-zinc-50/70">
                    <p className="text-xs font-semibold text-zinc-900 truncate">{user?.name}</p>
                    <p className="text-[11px] text-zinc-500 truncate">{user?.email}</p>
                  </div>
                  <Link
                    to="/"
                    onClick={() => setShowProfile(false)}
                    className="block px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50 border-b border-zinc-100"
                  >
                    Main Landing Page
                  </Link>
                  <Link
                    to="/settings"
                    onClick={() => setShowProfile(false)}
                    className="block px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50"
                  >
                    Account Settings
                  </Link>
                  <Link
                    to="/billing"
                    onClick={() => setShowProfile(false)}
                    className="block px-3 py-2 text-xs text-zinc-700 hover:bg-zinc-50"
                  >
                    Contracts & Billing
                  </Link>
                  <button
                    onClick={() => {
                      setShowProfile(false)
                      logout()
                    }}
                    className="w-full text-left px-3 py-2 text-xs text-rose-600 hover:bg-rose-50"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 min-w-0">{children}</main>
      </div>

      <CommandPalette open={paletteOpen} onClose={setPaletteOpen} />

      {showHelp && (
        <div
          className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setShowHelp(false)}
        >
          <div
            className="bg-white border border-zinc-200 rounded-2xl max-w-md w-full p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-base font-semibold text-zinc-950">InfluenceHub Help & Shortcuts</h3>
              <button onClick={() => setShowHelp(false)} className="text-zinc-400 hover:text-zinc-600">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3 text-xs text-zinc-600">
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200 flex justify-between">
                <span>Open Command Palette</span>
                <kbd className="px-2 py-0.5 bg-white border border-zinc-200 rounded font-semibold">⌘K / Ctrl+K</kbd>
              </div>
              <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200">
                <p className="font-semibold text-zinc-900 mb-1">Data Transparency</p>
                <p>Sample profiles are labeled Demo Dataset. Billing operates in Sandbox Mode until live keys are configured.</p>
              </div>
              <a
                href={`${API_BASE_URL.replace(/\/api$/, '')}/docs`}
                target="_blank"
                rel="noreferrer"
                className="block text-center py-2.5 rounded-xl bg-zinc-950 text-white font-medium hover:bg-zinc-800"
              >
                Open Interactive API Docs
              </a>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AppShell
