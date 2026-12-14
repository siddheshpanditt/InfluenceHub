import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts'
import { Star, IndianRupee, MessageSquare, TrendingUp, Calendar, CheckCircle, RefreshCw, Sparkles, Store, FileEdit } from 'lucide-react'
import { Link } from 'react-router-dom'
import toast from 'react-hot-toast'
import { apiCall, formatCurrency } from '../utils/api'

const InfluencerDashboard = () => {
  const [activeCollaborations, setActiveCollaborations] = useState([])
  const [earnings, setEarnings] = useState({
    thisMonth: 0,
    total: 0,
    pending: 0,
    breakdown: []
  })
  const [loading, setLoading] = useState(true)

  const loadDashboard = async () => {
    setLoading(true)
    try {
      const [statsRes, collabsRes] = await Promise.all([
        apiCall('/dashboard/influencer/stats'),
        apiCall('/dashboard/influencer/collaborations')
      ])
      if (statsRes) {
        setEarnings({
          thisMonth: statsRes.this_month_earnings || 0,
          total: statsRes.total_earnings || 0,
          pending: statsRes.pending_payment || 0,
          breakdown: statsRes.breakdown || []
        })
      }
      if (Array.isArray(collabsRes)) {
        setActiveCollaborations(collabsRes)
      }
    } catch (error) {
      console.error('Failed to load influencer dashboard:', error)
      toast.error(error.message || 'Could not load influencer dashboard')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadDashboard()
  }, [])

  const updateCollaborationStatus = async (collabId, nextStatus) => {
    try {
      await apiCall(`/dashboard/collaborations/${collabId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status: nextStatus })
      })
      toast.success(`Collaboration marked as ${nextStatus}`)
      loadDashboard()
    } catch (error) {
      toast.error(error.message || 'Could not update collaboration')
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'bg-blue-100 text-blue-800'
      case 'completed':
        return 'bg-green-100 text-green-800'
      case 'pending':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getProgressPercentage = (current, target) => {
    if (!target) return 0
    return Math.min((current / target) * 100, 100)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Influencer Dashboard</h1>
            <p className="text-slate-600">Track your live collaborations and earnings</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/ai-tools" className="btn-primary gap-1.5 text-xs sm:text-sm">
              <Sparkles className="w-4 h-4" />
              <span>Rate Card &amp; Script AI</span>
            </Link>
            <Link to="/marketplace" className="btn-secondary gap-1.5 text-xs sm:text-sm">
              <Store className="w-4 h-4" />
              <span>Brand Briefs</span>
            </Link>
            <button
              onClick={loadDashboard}
              className="flex items-center space-x-2 px-4 py-2 rounded-xl border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 font-medium text-xs sm:text-sm"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Earnings Overview (INR) */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">This Month (INR)</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(earnings.thisMonth)}</p>
                <p className="text-green-600 text-xs flex items-center mt-1">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  Live DB tracked
                </p>
              </div>
              <IndianRupee className="w-8 h-8 text-green-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Total Earned</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(earnings.total)}</p>
              </div>
              <Star className="w-8 h-8 text-yellow-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Active Campaigns</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">
                  {activeCollaborations.filter((c) => c.status === 'active').length}
                </p>
              </div>
              <MessageSquare className="w-8 h-8 text-blue-600" />
            </div>
          </motion.div>

          <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-slate-600 text-sm">Pending Payout</p>
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(earnings.pending)}</p>
              </div>
              <Calendar className="w-8 h-8 text-orange-600" />
            </div>
          </motion.div>
        </div>

        {/* Creator Toolkit Shortcuts */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <Link to="/ai-tools" className="modern-card p-4 hover:border-indigo-300 transition-colors flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">Creator Rate Card (₹ INR)</p>
              <p className="text-xs text-slate-500 mt-0.5">Quote fair Reel, Shorts &amp; Integration pricing + GST</p>
            </div>
            <IndianRupee className="w-5 h-5 text-indigo-600 shrink-0" />
          </Link>
          <Link to="/ai-tools" className="modern-card p-4 hover:border-indigo-300 transition-colors flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">Hinglish / English Script AI</p>
              <p className="text-xs text-slate-500 mt-0.5">Generate 3s video hooks &amp; sponsored script flows</p>
            </div>
            <Sparkles className="w-5 h-5 text-rose-600 shrink-0" />
          </Link>
          <Link to="/content-studio" className="modern-card p-4 hover:border-indigo-300 transition-colors flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold text-slate-900">Deliverable Studio</p>
              <p className="text-xs text-slate-500 mt-0.5">Submit campaign Reel links &amp; track brand approvals</p>
            </div>
            <FileEdit className="w-5 h-5 text-emerald-600 shrink-0" />
          </Link>
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Collaborations ({activeCollaborations.length})</h2>
            {activeCollaborations.length === 0 ? (
              <div className="text-center py-10 border border-dashed border-slate-200 rounded-xl bg-slate-50/70">
                <p className="text-sm font-medium text-slate-700 mb-1">No active brand deals yet</p>
                <p className="text-xs text-slate-500 mb-4">Apply to open Indian D2C &amp; Tech brand campaigns in the Marketplace.</p>
                <Link to="/marketplace" className="btn-primary text-xs px-4 py-2">
                  Explore Brand Briefs
                </Link>
              </div>
            ) : (
            <div className="space-y-4">
              {activeCollaborations.map((collab) => (
                <motion.div
                  key={collab.id}
                  className="border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                  whileHover={{ scale: 1.01 }}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h3 className="font-semibold text-slate-900">{collab.brand}</h3>
                      <p className="text-slate-600 text-sm">{collab.campaign}</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(collab.status)}`}>
                        {collab.status}
                      </span>
                      <p className="text-lg font-bold text-slate-900 mt-1 tabular-nums">{formatCurrency(collab.payment)}</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-3">
                    <div>
                      <p className="text-slate-600 text-xs">Deliverables</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {(collab.deliverables || []).map((item, index) => (
                          <span key={index} className="bg-slate-100 text-slate-700 px-2 py-1 rounded text-xs">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-slate-600 text-xs">Deadline</p>
                      <p className="text-slate-900 text-sm font-medium">{collab.deadline}</p>
                    </div>
                  </div>

                  {collab.status === 'active' && (
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>Engagement Progress</span>
                        <span>
                          {collab.current_engagement.toLocaleString()} / {collab.engagement_target.toLocaleString()}
                        </span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{
                            width: `${getProgressPercentage(collab.current_engagement, collab.engagement_target)}%`
                          }}
                        ></div>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center space-x-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-slate-600">Brand Rating: {collab.brand_rating}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      {collab.status === 'pending' && (
                        <button
                          onClick={() => updateCollaborationStatus(collab.id, 'active')}
                          className="px-3 py-1 rounded-md bg-blue-600 text-white text-xs font-medium hover:bg-blue-700"
                        >
                          Accept & Start
                        </button>
                      )}
                      {collab.status === 'active' && (
                        <button
                          onClick={() => updateCollaborationStatus(collab.id, 'completed')}
                          className="px-3 py-1 rounded-md bg-green-600 text-white text-xs font-medium hover:bg-green-700 flex items-center space-x-1"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>Mark Complete</span>
                        </button>
                      )}
                      {collab.status === 'completed' && (
                        <span className="text-green-600 text-sm font-medium">✓ Completed</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
            )}
          </div>

          <div className="modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Earnings Breakdown</h2>
            <div className="h-48 mb-4">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={earnings.breakdown}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {earnings.breakdown?.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(value)} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div className="space-y-2">
              {earnings.breakdown?.map((item, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-slate-600">{item.name}</span>
                  </div>
                  <span className="text-sm font-medium tabular-nums">{formatCurrency(item.value)}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Performance Chart */}
        <div className="modern-card p-6 mt-8">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Performance</h2>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={activeCollaborations.find((c) => c.status === 'active')?.performance || []}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="day" />
              <YAxis />
              <Tooltip />
              <Area type="monotone" dataKey="views" stackId="1" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="likes" stackId="2" stroke="#06b6d4" fill="#06b6d4" fillOpacity={0.6} />
              <Area type="monotone" dataKey="comments" stackId="3" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}

export default InfluencerDashboard
