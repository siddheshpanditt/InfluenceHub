import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Search,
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
  X
} from 'lucide-react'

const COMMAND_ITEMS = [
  { label: 'Overview Dashboard', path: '/', category: 'Navigation', icon: LayoutDashboard },
  { label: 'Discover Creators', path: '/search', category: 'Discovery', icon: Users },
  { label: 'Creator AI & Rate Card (₹)', path: '/ai-tools', category: 'Intelligence', icon: Shield },
  { label: 'Campaign Studio', path: '/setup', category: 'Campaigns', icon: Megaphone },
  { label: 'Marketplace & Briefs', path: '/marketplace', category: 'Marketplace', icon: Store },
  { label: 'AI Campaign Copilot', path: '/copilot', category: 'AI Workspace', icon: Sparkles },
  { label: 'Analytics & ROI', path: '/analytics', category: 'Analytics', icon: BarChart3 },
  { label: 'Content & Deliverable Studio', path: '/content-studio', category: 'Content', icon: FileEdit },
  { label: 'Messages & Outreach', path: '/messages', category: 'Outreach', icon: MessageSquare },
  { label: 'Contracts', path: '/billing?tab=contracts', category: 'Legal', icon: FileText },
  { label: 'INR Payments & GST Invoices', path: '/billing?tab=invoices', category: 'Billing', icon: CreditCard },
  { label: 'Executive Reports', path: '/reports', category: 'Reporting', icon: FileBarChart },
  { label: 'Profile & Settings', path: '/settings', category: 'Account', icon: Settings }
]

const CommandPalette = ({ open, onClose }) => {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) setQuery('')
  }, [open])

  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        onClose(open ? false : true)
      } else if (e.key === 'Escape' && open) {
        onClose(false)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  if (!open) return null

  const filtered = COMMAND_ITEMS.filter(
    (item) =>
      item.label.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  )

  return (
    <div
      className="fixed inset-0 z-50 bg-zinc-950/40 backdrop-blur-xs flex items-start justify-center pt-[12vh] px-4"
      onClick={() => onClose(false)}
    >
      <div
        className="w-full max-w-lg bg-white rounded-2xl border border-zinc-200 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center px-4 py-3 border-b border-zinc-200 gap-3">
          <Search className="w-4 h-4 text-zinc-400 shrink-0" />
          <input
            autoFocus
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to workspace, tool, or page..."
            className="flex-1 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none bg-transparent"
          />
          <button
            onClick={() => onClose(false)}
            className="text-zinc-400 hover:text-zinc-600 p-1 rounded"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-80 overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <p className="text-xs text-zinc-500 text-center py-8">No matching commands</p>
          ) : (
            filtered.map((item) => {
              const Icon = item.icon
              return (
                <button
                  key={item.path}
                  onClick={() => {
                    navigate(item.path)
                    onClose(false)
                  }}
                  className="w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover:bg-zinc-100 transition-colors group"
                >
                  <div className="flex items-center space-x-3">
                    <Icon className="w-4 h-4 text-zinc-500 group-hover:text-indigo-600" />
                    <span className="text-sm font-medium text-zinc-900">{item.label}</span>
                  </div>
                  <span className="text-[11px] text-zinc-400">{item.category}</span>
                </button>
              )
            })
          )}
        </div>
        <div className="px-4 py-2 bg-zinc-50 border-t border-zinc-200 flex items-center justify-between text-[11px] text-zinc-500">
          <span>Navigate anywhere quickly</span>
          <span>ESC to close</span>
        </div>
      </div>
    </div>
  )
}

export default CommandPalette
