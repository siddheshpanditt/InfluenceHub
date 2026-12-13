import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts'
import {
  TrendingUp,
  Users,
  MessageSquare,
  Target,
  Eye,
  DollarSign,
  Shield,
  Bot,
  Star,
  Building2,
  User
} from 'lucide-react'
import FraudDetector from '../components/AI/FraudDetector'
import MessageGenerator from '../components/AI/MessageGenerator'
import ReachCalculator from '../components/AI/ReachCalculator'
import { apiCall } from '../utils/api'

const UnifiedDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [activeTool, setActiveTool] = useState(null)
  const [userType, setUserType] = useState('company')
  const [data, setData] = useState({
    company: { campaigns: [], stats: { activeCampaigns: 0, totalReach: 0, collaborations: 0, avgRoi: 0 } },
    influencer: { collaborations: [], earnings: { thisMonth: 0, total: 0, pending: 0 } },
    performance: []
  })

  useEffect(() => {
    const loadUnified = async () => {
      try {
        const [compStats, compCamps, infStats, infCollabs] = await Promise.all([
          apiCall('/dashboard/company/stats'),
          apiCall('/dashboard/company/campaigns'),
          apiCall('/dashboard/influencer/stats'),
          apiCall('/dashboard/influencer/collaborations')
        ])

        setData({
          company: {
            campaigns: Array.isArray(compCamps) ? compCamps : [],
            stats: {
              activeCampaigns: compStats?.active_campaigns || 0,
              totalReach: compStats?.total_reach || 0,
              collaborations: compStats?.total_collaborations || 0,
              avgRoi: compStats?.avg_roi || 0
            }
          },
          influencer: {
            collaborations: Array.isArray(infCollabs) ? infCollabs : [],
            earnings: {
              thisMonth: infStats?.this_month_earnings || 0,
              total: infStats?.total_earnings || 0,
              pending: infStats?.pending_payment || 0
            }
          },
          performance: compCamps?.[0]?.performance || [
            { day: 'Mon', reach: 120000, engagement: 8500, earnings: 1200 },
            { day: 'Tue', reach: 135000, engagement: 9200, earnings: 1400 },
            { day: 'Wed', reach: 145000, engagement: 10100, earnings: 1600 },
            { day: 'Thu', reach: 158000, engagement: 11200, earnings: 1800 },
            { day: 'Fri', reach: 162000, engagement: 12000, earnings: 2000 }
          ]
        })
      } catch (err) {
        console.error('Unified dashboard load error:', err)
      }
    }
    loadUnified()
  }, [])

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Target },
    { id: 'campaigns', label: 'Campaigns', icon: TrendingUp },
    { id: 'collaborations', label: 'Collaborations', icon: Users },
    { id: 'ai-tools', label: 'AI Tools', icon: Bot },
    { id: 'analytics', label: 'Analytics', icon: Eye }
  ]

  const aiTools = [
    { id: 'fraud-detector', name: 'Fraud Detector', icon: Shield, color: 'from-red-500 to-pink-500' },
    { id: 'message-generator', name: 'Message Generator', icon: MessageSquare, color: 'from-green-500 to-emerald-500' },
    { id: 'reach-calculator', name: 'Reach Calculator', icon: TrendingUp, color: 'from-blue-500 to-cyan-500' }
  ]

  if (activeTool) {
    return (
      <div className="min-h-screen bg-slate-50 p-4 sm:p-6">
        <div className="max-w-6xl mx-auto">
          {activeTool === 'fraud-detector' && <FraudDetector onClose={() => setActiveTool(null)} />}
          {activeTool === 'message-generator' && <MessageGenerator onClose={() => setActiveTool(null)} />}
          {activeTool === 'reach-calculator' && <ReachCalculator onClose={() => setActiveTool(null)} />}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="bg-white border-b border-slate-200 p-4 sm:p-6">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">Unified Workspace</h1>
            <p className="text-slate-600 text-sm sm:text-base">Complete MongoDB-backed influencer marketing hub</p>
          </div>
          <div className="flex bg-slate-100 rounded-lg p-1 self-start sm:self-auto">
            <button
              onClick={() => setUserType('company')}
              className={`px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-all ${
                userType === 'company' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <Building2 className="w-4 h-4 inline mr-1.5" />
              Company
            </button>
            <button
              onClick={() => setUserType('influencer')}
              className={`px-3 sm:px-4 py-2 rounded-md text-xs sm:text-sm font-medium transition-all ${
                userType === 'influencer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
              }`}
            >
              <User className="w-4 h-4 inline mr-1.5" />
              Influencer
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        <div className="flex overflow-x-auto space-x-1 bg-slate-100 rounded-xl p-1 mb-8">
          {tabs.map((tab) => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-lg text-sm font-medium whitespace-nowrap transition-all ${
                  activeTab === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {activeTab === 'overview' && (
          <div className="space-y-8">
            {userType === 'company' ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Active Campaigns</p>
                      <p className="text-2xl font-bold text-slate-900">{data.company.stats.activeCampaigns}</p>
                    </div>
                    <Target className="w-8 h-8 text-purple-600" />
                  </div>
                </motion.div>
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Total Reach</p>
                      <p className="text-2xl font-bold text-slate-900">
                        {(data.company.stats.totalReach / 1000000).toFixed(1)}M
                      </p>
                    </div>
                    <Eye className="w-8 h-8 text-blue-600" />
                  </div>
                </motion.div>
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Collaborations</p>
                      <p className="text-2xl font-bold text-slate-900">{data.company.stats.collaborations}</p>
                    </div>
                    <Users className="w-8 h-8 text-green-600" />
                  </div>
                </motion.div>
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Avg ROI</p>
                      <p className="text-2xl font-bold text-slate-900">{data.company.stats.avgRoi}x</p>
                    </div>
                    <TrendingUp className="w-8 h-8 text-orange-600" />
                  </div>
                </motion.div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">This Month</p>
                      <p className="text-2xl font-bold text-slate-900">
                        ${data.influencer.earnings.thisMonth.toLocaleString()}
                      </p>
                    </div>
                    <DollarSign className="w-8 h-8 text-green-600" />
                  </div>
                </motion.div>
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Total Earned</p>
                      <p className="text-2xl font-bold text-slate-900">
                        ${data.influencer.earnings.total.toLocaleString()}
                      </p>
                    </div>
                    <Star className="w-8 h-8 text-yellow-600" />
                  </div>
                </motion.div>
                <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-slate-600 text-sm">Pending Payment</p>
                      <p className="text-2xl font-bold text-slate-900">
                        ${data.influencer.earnings.pending.toLocaleString()}
                      </p>
                    </div>
                    <MessageSquare className="w-8 h-8 text-orange-600" />
                  </div>
                </motion.div>
              </div>
            )}

            <div className="modern-card p-6">
              <h2 className="text-xl font-bold text-slate-900 mb-4">Performance Overview</h2>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={data.performance}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="day" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="reach" stroke="#8b5cf6" strokeWidth={2} />
                  <Line type="monotone" dataKey="engagement" stroke="#06b6d4" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {activeTab === 'campaigns' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.company.campaigns.map((camp) => (
              <div key={camp.id} className="modern-card p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-lg font-bold text-slate-900">{camp.name}</h3>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    {camp.status}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-slate-500">Reach</p>
                    <p className="font-semibold">{(camp.reach / 1000).toFixed(0)}K</p>
                  </div>
                  <div>
                    <p className="text-slate-500">ROI</p>
                    <p className="font-semibold">{camp.roi}x</p>
                  </div>
                  <div>
                    <p className="text-slate-500">Budget</p>
                    <p className="font-semibold">${(camp.budget / 1000).toFixed(0)}K</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'collaborations' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {data.influencer.collaborations.map((col) => (
              <div key={col.id} className="modern-card p-6">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-lg font-bold text-slate-900">{col.brand}</h3>
                  <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                    {col.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mb-3">{col.campaign}</p>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-500">Payment:</span>
                  <span className="font-bold text-slate-900">${col.payment}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === 'ai-tools' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {aiTools.map((tool) => {
              const Icon = tool.icon
              return (
                <motion.div
                  key={tool.id}
                  className="modern-card p-6 cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setActiveTool(tool.id)}
                >
                  <div
                    className={`w-12 h-12 bg-gradient-to-r ${tool.color} rounded-xl flex items-center justify-center mb-4`}
                  >
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-900 mb-2">{tool.name}</h3>
                  <p className="text-slate-600 text-sm">Click to open AI tool</p>
                </motion.div>
              )
            })}
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="modern-card p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4">Campaign Reach Comparison</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={data.company.campaigns}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="reach" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>
    </div>
  )
}

export default UnifiedDashboard
