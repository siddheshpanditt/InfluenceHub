import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { MessageSquare, Send, Search } from 'lucide-react'
import MessageGenerator from '../components/MessageGenerator'
import { apiCall } from '../utils/api'

const MessageCenter = () => {
  const [activeTab, setActiveTab] = useState('compose')
  const [messages, setMessages] = useState([])
  const [influencers, setInfluencers] = useState([])
  const [selectedInfluencer, setSelectedInfluencer] = useState(null)
  const [searchTerm, setSearchTerm] = useState('')

  const loadData = async () => {
    try {
      const [infRes, msgRes] = await Promise.all([
        apiCall('/influencers'),
        apiCall('/messages')
      ])
      if (infRes?.data) setInfluencers(infRes.data)
      if (msgRes?.data) setMessages(msgRes.data)
    } catch (error) {
      console.error('Error loading message center data:', error)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleMessageSent = async () => {
    await loadData()
    setSelectedInfluencer(null)
    setActiveTab('sent')
  }

  const filteredInfluencers = influencers.filter(
    (influencer) =>
      influencer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (influencer.handle || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (influencer.niche || '').toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-8"
        >
          <h1 className="text-4xl font-bold text-slate-900 mb-4">Message Center</h1>
          <p className="text-xl text-slate-600">
            Generate and send personalized messages persisted in MongoDB
          </p>
        </motion.div>

        <div className="flex space-x-1 mb-8 bg-white rounded-xl p-1 shadow-lg border border-slate-200 max-w-md mx-auto">
          <button
            onClick={() => setActiveTab('compose')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
              activeTab === 'compose'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Compose
          </button>
          <button
            onClick={() => setActiveTab('sent')}
            className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all ${
              activeTab === 'sent'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white shadow-lg'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            History ({messages.length})
          </button>
        </div>

        {activeTab === 'compose' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-1">
              <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
                <h3 className="text-lg font-semibold text-slate-900 mb-4">
                  Select Influencer ({filteredInfluencers.length})
                </h3>

                <div className="relative mb-4">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    placeholder="Search influencers..."
                  />
                </div>

                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {filteredInfluencers.map((influencer) => (
                    <motion.div
                      key={influencer.id}
                      whileHover={{ scale: 1.02 }}
                      onClick={() => setSelectedInfluencer(influencer)}
                      className={`p-4 rounded-lg border cursor-pointer transition-all ${
                        selectedInfluencer?.id === influencer.id
                          ? 'border-purple-300 bg-purple-50'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold">
                          {influencer.name.charAt(0)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-slate-900">{influencer.name}</h4>
                          <p className="text-sm text-slate-600">@{influencer.handle.replace(/^@/, '')}</p>
                          <p className="text-xs text-slate-500">{influencer.niche}</p>
                        </div>
                      </div>
                      <div className="mt-2 text-xs text-slate-600">
                        {(influencer.followers / 1000).toFixed(0)}K followers • {influencer.engagement_rate}% engagement
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-2">
              {selectedInfluencer ? (
                <MessageGenerator
                  key={selectedInfluencer.id}
                  influencer={selectedInfluencer}
                  onSend={handleMessageSent}
                />
              ) : (
                <div className="bg-white rounded-2xl p-12 shadow-lg border border-slate-200 text-center">
                  <MessageSquare className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-slate-900 mb-2">Select an Influencer</h3>
                  <p className="text-slate-600">
                    Choose an influencer from the list to start generating personalized messages
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'sent' && (
          <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
            <h3 className="text-xl font-bold text-slate-900 mb-6">Outreach Message History</h3>

            {messages.length > 0 ? (
              <div className="space-y-4">
                {messages.map((message) => (
                  <div key={message.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center text-white font-bold shrink-0">
                          {(message.influencer_name || 'C').charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-slate-900">{message.influencer_name}</h4>
                          <p className="text-sm text-slate-500">
                            {message.recipient_email || message.influencer_handle || 'Outreach message'}
                          </p>
                          <p className="text-sm text-slate-700 mt-2 line-clamp-2">{message.message}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`px-3 py-1 rounded-full text-xs font-medium ${
                            message.status === 'sent'
                              ? 'bg-green-100 text-green-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {message.status || 'sent'}
                        </span>
                        <p className="text-xs text-slate-500 mt-1">
                          {new Date(message.sent_at || message.created_at).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Send className="w-16 h-16 text-slate-300 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 mb-2">No Messages Sent</h3>
                <p className="text-slate-600 mb-6">
                  You haven't sent any messages yet. Start by composing your first message.
                </p>
                <button
                  onClick={() => setActiveTab('compose')}
                  className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
                >
                  Compose Message
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

export default MessageCenter
