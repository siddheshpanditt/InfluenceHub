import React, { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { Send, Copy, RefreshCw, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'

const MessageGenerator = ({ influencer, onSend }) => {
  const [formData, setFormData] = useState({
    influencer_name: influencer?.name || '',
    brand_name: '',
    product_type: '',
    tone: 'professional',
    collaboration_type: 'partnership'
  })
  const [generatedMessage, setGeneratedMessage] = useState('')
  const [loading, setLoading] = useState(false)
  const [email, setEmail] = useState(influencer?.email || '')

  useEffect(() => {
    setFormData((prev) => ({ ...prev, influencer_name: influencer?.name || '' }))
    setEmail(influencer?.email || '')
  }, [influencer])

  const generateMessage = async () => {
    setLoading(true)
    try {
      const data = await apiCall('/ai/message-generator', {
        method: 'POST',
        body: JSON.stringify(formData)
      })
      if (data.success) {
        setGeneratedMessage(data.message)
        toast.success('Message generated successfully!')
      }
    } catch (error) {
      console.error('Error generating message:', error)
      toast.error(error.message || 'Failed to generate message')
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async () => {
    if (!email || !generatedMessage) {
      toast.error('Please provide email and generate a message first')
      return
    }

    try {
      const data = await apiCall('/messages/send-email', {
        method: 'POST',
        body: JSON.stringify({
          email,
          subject: `Partnership Opportunity from ${formData.brand_name || 'InfluenceHub Brand'}`,
          message: generatedMessage,
          brand_name: formData.brand_name || 'InfluenceHub Brand',
          influencer_name: formData.influencer_name || influencer?.name,
          influencer_id: influencer?.id ? String(influencer.id) : ''
        })
      })
      if (data.success) {
        toast.success('Message sent and saved to history!')
        if (onSend) onSend(data.data)
      }
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error(error.message || 'Failed to send message')
    }
  }

  const copyMessage = () => {
    navigator.clipboard.writeText(generatedMessage)
    toast.success('Message copied to clipboard!')
  }

  return (
    <div className="bg-white rounded-2xl p-6 shadow-lg border border-slate-200">
      <div className="flex items-center space-x-3 mb-6">
        <div className="w-10 h-10 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
          <Sparkles className="w-5 h-5 text-white" />
        </div>
        <h3 className="text-xl font-bold text-slate-900">AI Message Generator</h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Influencer Name
            </label>
            <input
              type="text"
              value={formData.influencer_name}
              onChange={(e) => setFormData(prev => ({ ...prev, influencer_name: e.target.value }))}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter influencer name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Your Brand Name
            </label>
            <input
              type="text"
              value={formData.brand_name}
              onChange={(e) => setFormData(prev => ({ ...prev, brand_name: e.target.value }))}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="Enter your brand name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Product Type
            </label>
            <input
              type="text"
              value={formData.product_type}
              onChange={(e) => setFormData(prev => ({ ...prev, product_type: e.target.value }))}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="e.g., skincare products, tech gadgets"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Message Tone
              </label>
              <select
                value={formData.tone}
                onChange={(e) => setFormData(prev => ({ ...prev, tone: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="professional">Professional</option>
                <option value="friendly">Friendly</option>
                <option value="casual">Casual</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">
                Collaboration Type
              </label>
              <select
                value={formData.collaboration_type}
                onChange={(e) => setFormData(prev => ({ ...prev, collaboration_type: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="partnership">Partnership</option>
                <option value="sponsorship">Sponsorship</option>
                <option value="collaboration">Collaboration</option>
                <option value="brand_ambassador">Brand Ambassador</option>
              </select>
            </div>
          </div>

          <button
            onClick={generateMessage}
            disabled={loading || !formData.brand_name || !formData.influencer_name}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all disabled:opacity-50 flex items-center justify-center space-x-2"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Generating...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Message</span>
              </>
            )}
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Generated Message
            </label>
            <div className="relative">
              <textarea
                value={generatedMessage}
                onChange={(e) => setGeneratedMessage(e.target.value)}
                rows={8}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Your AI-generated message will appear here..."
              />
              {generatedMessage && (
                <button
                  onClick={copyMessage}
                  className="absolute top-3 right-3 p-2 text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <Copy className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Influencer Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              placeholder="influencer@example.com"
            />
          </div>

          <motion.button
            onClick={sendMessage}
            disabled={!email || !generatedMessage}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className="relative w-full bg-gradient-to-r from-green-500 via-emerald-500 to-teal-500 text-white py-4 rounded-xl font-bold text-lg hover:from-green-600 hover:via-emerald-600 hover:to-teal-600 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 overflow-hidden"
          >
            <div className="flex items-center space-x-2 relative z-10">
              <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center">
                <Send className="w-4 h-4" />
              </div>
              <span>Send Message</span>
            </div>
            {!(!email || !generatedMessage) && (
              <div className="absolute inset-0 bg-gradient-to-r from-green-400/20 via-emerald-400/20 to-teal-400/20 animate-pulse" />
            )}
          </motion.button>

          {generatedMessage && (
            <div className="bg-slate-50 rounded-lg p-4">
              <div className="text-sm text-slate-600 space-y-1">
                <div>Character Count: {generatedMessage.length}</div>
                <div>Estimated Response Rate: 35-45%</div>
                <div>Best Send Time: Tuesday 10 AM</div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default MessageGenerator