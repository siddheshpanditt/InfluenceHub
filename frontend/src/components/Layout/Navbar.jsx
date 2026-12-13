import React from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Rocket, Menu, X, Sparkles, LogOut, Settings } from 'lucide-react'
import { useAuth } from '../../contexts/AuthContext'

const Navbar = () => {
  const location = useLocation()
  const { user, logout } = useAuth()
  const [isOpen, setIsOpen] = React.useState(false)
  const [showUserMenu, setShowUserMenu] = React.useState(false)

  const getNavItems = () => {
    if (!user) return [{ path: '/', label: 'Home' }]
    
    const userType = user.userType || 'company'
    if (userType === 'company') {
      return [
        { path: '/company-dashboard', label: 'Dashboard' },
        { path: '/setup', label: 'Create Campaign' },
        { path: '/search', label: 'Find Influencers' },
        { path: '/analytics', label: 'Analytics' },
        { path: '/marketplace', label: 'Marketplace' },
        { path: '/portfolios', label: 'Portfolios' },
        { path: '/messages', label: 'Messages' },
        { path: '/calendar', label: 'Calendar' },
        { path: '/ai-tools', label: 'AI Tools' }
      ]
    } else {
      return [
        { path: '/influencer-dashboard', label: 'Dashboard' },
        { path: '/marketplace', label: 'Find Brands' },
        { path: '/portfolios', label: 'Portfolios' },
        { path: '/messages', label: 'Messages' },
        { path: '/analytics', label: 'My Analytics' },
        { path: '/calendar', label: 'Calendar' },
        { path: '/ai-tools', label: 'AI Tools' }
      ]
    }
  }
  
  const navItems = getNavItems()

  return (
    <motion.nav 
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/95 backdrop-blur-md border-b border-slate-200/50 sticky top-0 z-50 shadow-sm"
    >
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link to="/" className="flex items-center space-x-3 group">
            <motion.div 
              whileHover={{ scale: 1.1, rotate: 5 }}
              className="flex items-center justify-center w-12 h-12 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-2xl shadow-lg transition-all duration-200 animate-pulse-glow"
            >
              <Rocket className="w-6 h-6 text-white" />
            </motion.div>
            <div className="flex items-center space-x-1">
              <motion.span 
                whileHover={{ scale: 1.05 }}
                className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent"
              >
                InfluenceHub
              </motion.span>
            </div>
          </Link>

          <div className="hidden md:flex items-center space-x-8">
            {user && navItems.map((item, index) => (
              <motion.div
                key={item.path}
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 + 0.2 }}
              >
                <Link
                  to={item.path}
                  className={`text-sm font-medium transition-all duration-200 relative group ${
                    location.pathname === item.path
                      ? 'text-slate-900'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {item.label}
                  <motion.div
                    className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-indigo-600 to-purple-600 group-hover:w-full transition-all duration-300"
                    whileHover={{ width: '100%' }}
                  />
                </Link>
              </motion.div>
            ))}
            {user?.userType === 'company' && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.6 }}
              >
                <Link 
                  to="/setup" 
                  className="bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-700 hover:to-purple-700 text-white font-medium px-4 py-2 rounded-lg transition-all duration-200 text-sm hover-lift"
                >
                  New Campaign
                </Link>
              </motion.div>
            )}
            
            {user && (
              <div className="relative">
                <button
                  onClick={() => setShowUserMenu(!showUserMenu)}
                  className="flex items-center space-x-2 bg-white/80 hover:bg-white border border-slate-300 text-slate-700 px-4 py-2 rounded-lg transition-colors duration-200"
                >
                  <div className="w-6 h-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-xs font-bold">
                    {user.name?.charAt(0) || 'U'}
                  </div>
                  <span className="text-sm font-medium">{user.name || 'User'}</span>
                </button>
              
              <AnimatePresence>
                {showUserMenu && (
                  <motion.div 
                    initial={{ opacity: 0, scale: 0.95, y: -10 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -10 }}
                    transition={{ duration: 0.2 }}
                    className="absolute right-0 top-full mt-2 w-48 bg-white border border-slate-200 rounded-lg shadow-lg z-50"
                  >
                    <div className="p-3 border-b border-slate-200">
                      <p className="text-slate-900 font-semibold">{user?.name || 'User'}</p>
                      <p className="text-slate-600 text-sm">{user?.email || 'user@example.com'}</p>
                    </div>
                    <Link
                      to="/settings"
                      onClick={() => setShowUserMenu(false)}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
                    >
                      <Settings className="w-4 h-4" />
                      <span>Profile Settings</span>
                    </Link>
                    <motion.button
                      whileHover={{ backgroundColor: 'rgb(248 250 252)' }}
                      onClick={() => {
                        logout()
                        setShowUserMenu(false)
                      }}
                      className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:text-slate-900 transition-colors"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign Out</span>
                    </motion.button>
                  </motion.div>
                )}
              </AnimatePresence>
              </div>
            )}
          </div>

          <button
            className="md:hidden text-slate-900"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>

        <AnimatePresence>
          {isOpen && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="md:hidden py-4 border-t border-slate-200"
            >
            {user && navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className="block py-2 text-slate-600 hover:text-slate-900"
                onClick={() => setIsOpen(false)}
              >
                {item.label}
              </Link>
            ))}
            {user?.userType === 'company' && (
              <Link
                to="/setup"
                className="block mt-4 btn-primary text-center text-sm px-4 py-2"
                onClick={() => setIsOpen(false)}
              >
                New Campaign
              </Link>
            )}
            
            <div className="mt-4 pt-4 border-t border-slate-200">
              <div className="flex items-center space-x-2 mb-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white text-sm font-bold">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <p className="text-slate-900 font-semibold text-sm">{user?.name || 'User'}</p>
                  <p className="text-slate-600 text-xs">{user?.email || 'user@example.com'}</p>
                </div>
              </div>
              <button
                onClick={() => {
                  logout()
                  setIsOpen(false)
                }}
                className="w-full flex items-center space-x-2 px-3 py-2 text-slate-600 hover:text-slate-900 bg-slate-50 rounded-lg transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.nav>
  )
}

export default Navbar