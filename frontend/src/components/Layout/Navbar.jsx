import React, { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Rocket, Menu, X, LogOut, Settings, Bell, CreditCard } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'
import { apiCall, API_BASE_URL } from '../../utils/api'

const Navbar = () => {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = useState(false)
  const [showUserMenu, setShowUserMenu] = useState(false)
  const [showNotifs, setShowNotifs] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)

  const loadNotifications = async () => {
    if (!user) return
    try {
      const res = await apiCall('/notifications')
      if (res.success) {
        setNotifications(res.data || [])
        setUnreadCount(res.unread_count || 0)
      }
    } catch {
      // ignore if offline
    }
  }

  useEffect(() => {
    if (!user) return
    loadNotifications()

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
          // ignore parse error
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

  const getNavItems = () => {
    if (!user) return [{ path: '/', label: 'Home' }]
    const userType = user.userType || 'company'
    if (userType === 'admin') {
      return [
        { path: '/admin-dashboard', label: 'Admin' },
        { path: '/company-dashboard', label: 'Campaigns' },
        { path: '/agency-dashboard', label: 'Agency' },
        { path: '/search', label: 'Creators' },
        { path: '/analytics', label: 'Analytics' },
        { path: '/billing', label: 'Billing' },
        { path: '/ai-tools', label: 'AI Tools' }
      ]
    }
    if (userType === 'agency') {
      return [
        { path: '/agency-dashboard', label: 'Agency' },
        { path: '/company-dashboard', label: 'Campaigns' },
        { path: '/search', label: 'Creators' },
        { path: '/marketplace', label: 'Marketplace' },
        { path: '/analytics', label: 'Analytics' },
        { path: '/billing', label: 'Contracts' },
        { path: '/ai-tools', label: 'AI Tools' }
      ]
    }
    if (userType === 'company') {
      return [
        { path: '/company-dashboard', label: 'Dashboard' },
        { path: '/setup', label: 'Studio' },
        { path: '/search', label: 'Discovery' },
        { path: '/analytics', label: 'Analytics' },
        { path: '/marketplace', label: 'Marketplace' },
        { path: '/portfolios', label: 'Portfolios' },
        { path: '/messages', label: 'Messages' },
        { path: '/billing', label: 'Billing' },
        { path: '/ai-tools', label: 'AI Tools' }
      ]
    }
    return [
      { path: '/influencer-dashboard', label: 'Dashboard' },
      { path: '/marketplace', label: 'Find Brands' },
      { path: '/portfolios', label: 'Portfolios' },
      { path: '/messages', label: 'Messages' },
      { path: '/billing', label: 'Contracts' },
      { path: '/calendar', label: 'Calendar' },
      { path: '/ai-tools', label: 'AI Tools' }
    ]
  }

  const navItems = getNavItems()

  return (
    <motion.nav
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.4 }}
      className="bg-white/95 backdrop-blur-md border-b border-slate-200/80 sticky top-0 z-50 shadow-sm"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between h-16 gap-3">
          <Link to="/" className="flex items-center space-x-2.5 shrink-0">
            <motion.div
              whileHover={{ scale: 1.08, rotate: 5 }}
              className="flex items-center justify-center w-10 h-10 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl shadow-md"
            >
              <Rocket className="w-5 h-5 text-white" />
            </motion.div>
            <span className="text-xl sm:text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              InfluenceHub
            </span>
          </Link>

          <div className="hidden xl:flex items-center space-x-4 2xl:space-x-5">
            {user &&
              navItems.map((item) => {
                const isActive = location.pathname === item.path
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`text-sm font-medium whitespace-nowrap transition-colors py-1 relative ${
                      isActive ? 'text-indigo-600 font-semibold' : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <span className="absolute -bottom-1 left-0 right-0 h-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full" />
                    )}
                  </Link>
                )
              })}

            {(user?.userType === 'company' || user?.userType === 'agency') && (
              <Link
                to="/setup"
                className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium px-3.5 py-2 rounded-lg transition-all text-sm whitespace-nowrap shadow-sm"
              >
                + Campaign
              </Link>
            )}

            {user && (
              <div className="relative">
                <button
                  aria-label="Notifications"
                  onClick={() => {
                    setShowNotifs(!showNotifs)
                    setShowUserMenu(false)
                  }}
                  className="relative p-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                      {unreadCount}
                    </span>
                  )}
                </button>
                {showNotifs && (
                  <div className="absolute right-0 top-full mt-2 w-80 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden">
                    <div className="p-3 border-b border-slate-100 flex items-center justify-between">
                      <span className="font-semibold text-sm text-slate-900">Notifications</span>
                      <button onClick={markAllRead} className="text-xs text-indigo-600 hover:underline">
                        Mark all read
                      </button>
                    </div>
                    <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                      {notifications.length === 0 ? (
                        <p className="p-4 text-xs text-slate-500 text-center">No notifications yet</p>
                      ) : (
                        notifications.map((n) => (
                          <div key={n.id} className={`p-3 text-xs ${n.read ? 'bg-white' : 'bg-indigo-50/40'}`}>
                            <p className="font-semibold text-slate-900">{n.title}</p>
                            <p className="text-slate-600 mt-0.5">{n.message}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                )}
              </div>
            )}

            {user && (
              <div className="relative">
                <button
                  onClick={() => {
                    setShowUserMenu(!showUserMenu)
                    setShowNotifs(false)
                  }}
                  className="flex items-center space-x-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg transition-colors"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-sm font-medium max-w-[100px] truncate">{user.name || 'User'}</span>
                </button>

                <AnimatePresence>
                  {showUserMenu && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: -8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ duration: 0.15 }}
                      className="absolute right-0 top-full mt-2 w-56 bg-white border border-slate-200 rounded-xl shadow-xl z-50 overflow-hidden"
                    >
                      <div className="p-3 border-b border-slate-100 bg-slate-50/70">
                        <p className="text-slate-900 font-semibold text-sm truncate">{user?.name || 'User'}</p>
                        <p className="text-slate-500 text-xs truncate">{user?.email || 'user@example.com'}</p>
                      </div>
                      <Link
                        to="/billing"
                        onClick={() => setShowUserMenu(false)}
                        className="w-full flex items-center space-x-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <CreditCard className="w-4 h-4" />
                        <span>Contracts & Billing</span>
                      </Link>
                      <Link
                        to="/settings"
                        onClick={() => setShowUserMenu(false)}
                        className="w-full flex items-center space-x-2 px-3 py-2.5 text-sm text-slate-700 hover:bg-slate-50 transition-colors"
                      >
                        <Settings className="w-4 h-4" />
                        <span>Profile Settings</span>
                      </Link>
                      <button
                        onClick={() => {
                          logout()
                          setShowUserMenu(false)
                        }}
                        className="w-full flex items-center space-x-2 px-3 py-2.5 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Sign Out</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>

          {/* Mobile & Tablet Actions */}
          <div className="flex xl:hidden items-center space-x-2">
            {user && (
              <button
                aria-label="Mobile Notifications"
                onClick={() => setShowNotifs(!showNotifs)}
                className="relative p-2 rounded-lg text-slate-700 hover:bg-slate-100"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </button>
            )}
            <button
              aria-label="Toggle navigation menu"
              className="p-2 rounded-lg text-slate-700 hover:bg-slate-100 transition-colors"
              onClick={() => setIsOpen(!isOpen)}
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.25 }}
              className="xl:hidden pb-4 pt-2 border-t border-slate-200 overflow-hidden"
            >
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mb-3">
                {user &&
                  navItems.map((item) => {
                    const isActive = location.pathname === item.path
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                          isActive ? 'bg-indigo-50 text-indigo-700 font-semibold' : 'text-slate-700 hover:bg-slate-50'
                        }`}
                        onClick={() => setIsOpen(false)}
                      >
                        {item.label}
                      </Link>
                    )
                  })}
              </div>

              {(user?.userType === 'company' || user?.userType === 'agency') && (
                <Link
                  to="/setup"
                  className="block w-full btn-primary text-center text-sm py-2.5 mb-3"
                  onClick={() => setIsOpen(false)}
                >
                  + New Campaign
                </Link>
              )}

              <div className="pt-3 border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center space-x-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold shrink-0">
                    {user?.name?.charAt(0) || 'U'}
                  </div>
                  <div className="min-w-0">
                    <p className="text-slate-900 font-semibold text-sm truncate">{user?.name || 'User'}</p>
                    <p className="text-slate-500 text-xs truncate">{user?.email || 'user@example.com'}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Link
                    to="/settings"
                    onClick={() => setIsOpen(false)}
                    className="flex items-center space-x-1.5 px-3 py-2 text-sm text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Settings</span>
                  </Link>
                  <button
                    onClick={() => {
                      logout()
                      setIsOpen(false)
                    }}
                    className="flex items-center space-x-1.5 px-3 py-2 text-sm text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}

export default Navbar
