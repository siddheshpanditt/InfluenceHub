import React, { useState, useRef, useEffect } from 'react'
import { MessageCircle, Send, X, Bot, User, CheckCircle, Sparkles } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../../utils/api'

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false)
  const [messages, setMessages] = useState([
    {
      id: 1,
      text: "Hi! I'm InfluenceHub's AI Campaign Copilot — connected to your live MongoDB workspace. Ask me to find creators, compare performance, analyze budgets, or draft a campaign.",
      sender: 'bot',
      timestamp: new Date()
    }
  ])
  const [input, setInput] = useState('')
  const [isTyping, setIsTyping] = useState(false)
  const messagesEndRef = useRef(null)

  const quickPrompts = [
    'Find Indian technology influencers under ₹5,000',
    'Which campaign performed best?',
    'Analyse my campaign budget',
    'Suggest a campaign for a new skincare brand'
  ]

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendPrompt = async (textToSend, confirmAction = null) => {
    const promptText = textToSend.trim()
    if (!promptText && !confirmAction) return

    if (!confirmAction) {
      setMessages((prev) => [
        ...prev,
        { id: Date.now(), text: promptText, sender: 'user', timestamp: new Date() }
      ])
      setInput('')
    }

    setIsTyping(true)
    try {
      const res = await apiCall('/ai/copilot', {
        method: 'POST',
        body: JSON.stringify({
          prompt: promptText || 'Confirm action',
          ...(confirmAction ? { confirm_action: confirmAction } : {})
        })
      })

      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: res.reply,
          sender: 'bot',
          toolUsed: res.tool_used,
          requiresConfirmation: res.requires_confirmation,
          proposedAction: res.proposed_action,
          confirmed: false,
          timestamp: new Date()
        }
      ])
    } catch (error) {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          text: error.message || 'Copilot could not complete the request.',
          sender: 'bot',
          timestamp: new Date()
        }
      ])
    } finally {
      setIsTyping(false)
    }
  }

  const handleConfirmAction = async (msgId, proposedAction) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, confirmed: true, requiresConfirmation: false } : m))
    )
    toast.success('Executing confirmed action...')
    await sendPrompt('Execute confirmed action', proposedAction)
  }

  return (
    <>
      <button
        aria-label="Toggle AI Assistant"
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 w-12 h-12 sm:w-14 sm:h-14 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-full shadow-lg hover:shadow-xl transition-all duration-300 flex items-center justify-center z-50"
      >
        {isOpen ? <X className="w-5 h-5 sm:w-6 sm:h-6" /> : <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6" />}
      </button>

      {isOpen && (
        <div className="fixed bottom-20 right-4 sm:bottom-24 sm:right-6 w-[calc(100vw-2rem)] sm:w-[400px] h-[72vh] max-h-[520px] bg-white rounded-2xl shadow-2xl border border-slate-200 flex flex-col z-50 overflow-hidden">
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-4 flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Sparkles className="w-5 h-5" />
              <div>
                <span className="font-semibold text-sm block">AI Campaign Copilot</span>
                <span className="text-[11px] text-white/80">Connected to live MongoDB</span>
              </div>
            </div>
            <button onClick={() => setIsOpen(false)} className="text-white/80 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex gap-1.5 overflow-x-auto">
            {quickPrompts.map((qp, idx) => (
              <button
                key={idx}
                onClick={() => sendPrompt(qp)}
                className="text-[11px] px-2.5 py-1 rounded-full bg-white border border-slate-200 text-slate-700 hover:border-purple-400 hover:text-purple-700 whitespace-nowrap shrink-0"
              >
                {qp}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.map((message) => (
              <div
                key={message.id}
                className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] p-3 rounded-xl text-sm ${
                    message.sender === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-900'
                  }`}
                >
                  <div className="flex items-start space-x-2">
                    {message.sender === 'bot' ? (
                      <Bot className="w-4 h-4 mt-0.5 text-indigo-600 shrink-0" />
                    ) : (
                      <User className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0 space-y-2">
                      <p className="whitespace-pre-line break-words leading-relaxed">{message.text}</p>
                      {message.toolUsed && (
                        <span className="inline-block text-[10px] px-2 py-0.5 rounded bg-white/80 text-slate-500 border border-slate-200">
                          Tool: {message.toolUsed}
                        </span>
                      )}
                      {message.requiresConfirmation && message.proposedAction && (
                        <button
                          onClick={() => handleConfirmAction(message.id, message.proposedAction)}
                          className="mt-1 w-full flex items-center justify-center space-x-1.5 px-3 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <CheckCircle className="w-3.5 h-3.5" />
                          <span>{message.proposedAction.label}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-slate-100 px-3 py-2 rounded-xl text-xs text-slate-500 flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-indigo-600 animate-pulse" />
                  <span>Querying workspace...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 border-t border-slate-200 bg-white">
            <div className="flex space-x-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault()
                    sendPrompt(input)
                  }
                }}
                placeholder="Ask Copilot anything..."
                className="flex-1 px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                onClick={() => sendPrompt(input)}
                disabled={!input.trim() || isTyping}
                className="px-3.5 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}

export default Chatbot
