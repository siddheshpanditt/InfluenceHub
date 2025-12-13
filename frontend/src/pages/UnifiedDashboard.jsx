import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts'
import { TrendingUp, Users, MessageSquare, Target, Eye, DollarSign, Shield, Bot, Send, Star, Building2, User } from 'lucide-react'
import FraudDetector from '../components/AI/FraudDetector'
import MessageGenerator from '../components/AI/MessageGenerator'
import ReachCalculator from '../components/AI/ReachCalculator'

const UnifiedDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview')
  const [activeTool, setActiveTool] = useState(null)
  const [userType, setUserType] = useState('company')
  const [data, setData] = useState({})

  useEffect(() => {
    // Mock unified data
    setData({
      company: {
        campaigns: [
          { id: '1', name: 'EcoGlow Summer', status: 'active', budget: 25000, spent: 18500, roi: 4.2, reach: 890000 },
          { id: '2', name: 'Fitness Gear Pro', status: 'active', budget: 15000, spent: 12200, roi: 3.8, reach: 450000 }
        ],
        stats: { activeCampaigns: 2, totalReach: 1340000, collaborations: 13, avgRoi: 4.0 }
      },
      influencer: {
        collaborations: [
          { id: '1', brand: 'EcoGlow', payment: 2500, status: 'active', progress: 84 },
          { id: '2', brand: 'FitGear', payment: 1800, status: 'completed', progress: 100 }
        ],
        earnings: { thisMonth: 7500, total: 45600, pending: 3200 }
      },
      performance: [
        { day: 'Mon', reach: 120000, engagement: 8500, earnings: 1200 },
        { day: 'Tue', reach: 135000, engagement: 9200, earnings: 1400 },
        { day: 'Wed', reach: 145000, engagement: 10100, earnings: 1600 },
        { day: 'Thu', reach: 158000, engagement: 11200, earnings: 1800 },
        { day: 'Fri', reach: 162000, engagement: 12000, earnings: 2000 }
      ]
    })
  }, [])

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Target },
    { id: 'campaigns', label: 'Campaigns', icon: TrendingUp },
    { id: 'collaborations', label: 'Collaborations', icon: Users },
    { id: 'ai-tools', label: 'AI Tools', icon: Bot },
    { id: 'analytics', label: 'Analytics', icon: BarChart }
  ]

  const aiTools = [
    { id: 'fraud-detector', name: 'Fraud Detector', icon: Shield, color: 'from-red-500 to-pink-500' },
    { id: 'message-generator', name: 'Message Generator', icon: MessageSquare, color: 'from-green-500 to-emerald-500' },
    { id: 'reach-calculator', name: 'Reach Calculator', icon: TrendingUp, color: 'from-blue-500 to-cyan-500' }
  ]

  const renderTool = () => {
    switch (activeTool) {
      case 'fraud-detector': return <FraudDetector onClose={() => setActiveTool(null)} />
      case 'message-generator': return <MessageGenerator onClose={() => setActiveTool(null)} />
      case 'reach-calculator': return <ReachCalculator onClose={() => setActiveTool(null)} />
      default: return null
    }
  }

  if (activeTool) {
    return (
      <div className="min-h-screen bg-slate-50 p-6">
        <div className="max-w-6xl mx-auto">
          {renderTool()}
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {/* Header */}
      <div className="bg-white border-b border-slate-200 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">ICY Dashboard</h1>
              <p className="text-slate-600">Complete influencer marketing platform</p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex bg-slate-100 rounded-lg p-1">
                <button
                  onClick={() => setUserType('company')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    userType === 'company' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <Building2 className="w-4 h-4 inline mr-2" />
                  Company
                </button>
                <button
                  onClick={() => setUserType('influencer')}
                  className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                    userType === 'influencer' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600'
                  }`}
                >
                  <User className="w-4 h-4 inline mr-2" />
                  Influencer
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-slate-100 rounded-lg p-1 mb-8">
          {tabs.map(tab => {
            const Icon = tab.icon
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  activeTab === tab.id ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            )
          })}
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-8">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {userType === 'company' ? (
                <>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Active Campaigns</p>
                        <p className="text-2xl font-bold text-slate-900">{data.company?.stats.activeCampaigns}</p>
                      </div>
                      <Target className="w-8 h-8 text-purple-600" />
                    </div>
                  </motion.div>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Total Reach</p>
                        <p className="text-2xl font-bold text-slate-900">{(data.company?.stats.totalReach / 1000000).toFixed(1)}M</p>
                      </div>
                      <Eye className="w-8 h-8 text-blue-600" />
                    </div>
                  </motion.div>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Collaborations</p>
                        <p className="text-2xl font-bold text-slate-900">{data.company?.stats.collaborations}</p>
                      </div>
                      <Users className="w-8 h-8 text-green-600" />
                    </div>
                  </motion.div>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Avg ROI</p>
                        <p className="text-2xl font-bold text-slate-900">{data.company?.stats.avgRoi}x</p>
                      </div>
                      <TrendingUp className="w-8 h-8 text-orange-600" />
                    </div>
                  </motion.div>
                </>
              ) : (
                <>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">This Month</p>
                        <p className="text-2xl font-bold text-slate-900">${data.influencer?.earnings.thisMonth?.toLocaleString()}</p>
                      </div>
                      <DollarSign className="w-8 h-8 text-green-600" />
                    </div>
                  </motion.div>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Total Earned</p>
                        <p className="text-2xl font-bold text-slate-900">${data.influencer?.earnings.total?.toLocaleString()}</p>
                      </div>
                      <Star className="w-8 h-8 text-yellow-600" />
                    </div>
                  </motion.div>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Active Collabs</p>
                        <p className="text-2xl font-bold text-slate-900">{data.influencer?.collaborations.filter(c => c.status === 'active').length}</p>
                      </div>
                      <MessageSquare className="w-8 h-8 text-blue-600" />
                    </div>
                  </motion.div>
                  <motion.div className="modern-card p-6" whileHover={{ scale: 1.02 }}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-slate-600 text-sm">Pending</p>
                        <p className="text-2xl font-bold text-slate-900">${data.influencer?.earnings.pending?.toLocaleString()}</p>
                      </div>
                      <Eye className="w-8 h-8 text-orange-600" />
                    </div>
                  </motion.div>
                </>
              )}
            </div>

            {/* Performance Chart */}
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
                  {userType === 'influencer' && <Line type="monotone" dataKey="earnings" stroke="#10b981" strokeWidth={2} />}
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Campaigns Tab */}
        {activeTab === 'campaigns' && userType === 'company' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Active Campaigns</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {data.company?.campaigns.map(campaign => (
                <motion.div key={campaign.id} className="modern-card p-6" whileHover={{ scale: 1.01 }}>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-semibold text-slate-900">{campaign.name}</h3>
                    <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm">{campaign.status}</span>
                  </div>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <p className="text-slate-600">Budget</p>
                      <p className="font-medium">${(campaign.budget / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-slate-600">Spent</p>
                      <p className="font-medium">${(campaign.spent / 1000).toFixed(0)}K</p>
                    </div>
                    <div>
                      <p className="text-slate-600">ROI</p>
                      <p className="font-medium">{campaign.roi}x</p>
                    </div>
                  </div>
                  <div className="mt-4">
                    <div className="flex justify-between text-xs text-slate-600 mb-1">
                      <span>Budget Usage</span>
                      <span>{((campaign.spent / campaign.budget) * 100).toFixed(0)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full"
                        style={{ width: `${(campaign.spent / campaign.budget) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* Collaborations Tab */}
        {activeTab === 'collaborations' && userType === 'influencer' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Active Collaborations</h2>
            <div className="space-y-4">
              {data.influencer?.collaborations.map(collab => (
                <motion.div key={collab.id} className="modern-card p-6" whileHover={{ scale: 1.01 }}>
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">{collab.brand}</h3>
                      <p className="text-slate-600">Brand Partnership</p>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded text-sm ${
                        collab.status === 'active' ? 'bg-blue-100 text-blue-800' : 'bg-green-100 text-green-800'
                      }`}>
                        {collab.status}
                      </span>
                      <p className="text-lg font-bold text-slate-900 mt-1">${collab.payment}</p>
                    </div>
                  </div>
                  {collab.status === 'active' && (
                    <div>
                      <div className="flex justify-between text-xs text-slate-600 mb-1">
                        <span>Progress</span>
                        <span>{collab.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${collab.progress}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* AI Tools Tab */}
        {activeTab === 'ai-tools' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">AI-Powered Tools</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {aiTools.map(tool => {
                const Icon = tool.icon
                return (
                  <motion.div
                    key={tool.id}
                    whileHover={{ scale: 1.02 }}
                    className="modern-card p-6 cursor-pointer"
                    onClick={() => setActiveTool(tool.id)}
                  >
                    <div className={`w-12 h-12 bg-gradient-to-r ${tool.color} rounded-xl flex items-center justify-center mb-4`}>
                      <Icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-900 mb-2">{tool.name}</h3>
                    <button className="w-full btn-primary">Launch Tool</button>
                  </motion.div>
                )
              })}
            </div>
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-slate-900">Analytics & Insights</h2>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="modern-card p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Performance Trends</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={data.performance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="reach" fill="#8b5cf6" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              <div className="modern-card p-6">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">Engagement Analysis</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={data.performance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="day" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="engagement" stroke="#06b6d4" strokeWidth={3} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default UnifiedDashboard