import React, { useState, useRef, useEffect } from 'react'
import { Sparkles, Send, Bot, User, CheckCircle, Terminal, Trash2 } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'
import { Badge, Card, PageHeader } from '../components/ds'

const SUGGESTED_PROMPTS = [
  'Find Indian technology influencers under ₹5,000',
  'Which campaign performed best?',
  'Compare top 5 influencers',
  'Analyse my campaign budget',
  'Suggest a campaign for a new skincare brand',
  'Generate a collaboration proposal'
]

const renderFormattedText = (text) => {
  if (!text) return null
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g)
  return parts.map((part, idx) =>
    part.startsWith('**') && part.endsWith('**') ? (
      <strong key={idx} className="font-semibold text-zinc-950">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <React.Fragment key={idx}>{part}</React.Fragment>
    )
  )
}

const CopilotPage = () => {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: 'bot',
      text: 'Welcome to the AI Campaign Copilot workspace. I query your live MongoDB Atlas data to discover creators, compare campaign ROI, audit budgets, and draft campaigns with your confirmation.',
      toolUsed: 'workspace.ready'
    }
  ])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const endRef = useRef(null)

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const sendPrompt = async (promptText, confirmAction = null) => {
    const clean = (promptText || '').trim()
    if (!clean && !confirmAction) return

    if (!confirmAction) {
      setMessages((prev) => [...prev, { id: Date.now(), sender: 'user', text: clean }])
      setInput('')
    }

    setLoading(true)
    try {
      const res = await apiCall('/ai/copilot', {
        method: 'POST',
        body: JSON.stringify({
          prompt: clean || 'Confirm action',
          ...(confirmAction ? { confirm_action: confirmAction } : {})
        })
      })
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          sender: 'bot',
          text: res.reply,
          toolUsed: res.tool_used,
          data: res.data,
          requiresConfirmation: res.requires_confirmation,
          proposedAction: res.proposed_action
        }
      ])
    } catch (err) {
      toast.error(err.message || 'Copilot request failed')
    } finally {
      setLoading(false)
    }
  }

  const handleConfirm = async (msgId, action) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === msgId ? { ...m, requiresConfirmation: false, confirmed: true } : m))
    )
    toast.success('Executing confirmed action...')
    await sendPrompt('Confirm action', action)
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
      <PageHeader
        title="AI Campaign Copilot"
        description="Context-aware assistant wired directly to your live MongoDB Atlas workspace"
        badge={<Badge variant="brand">Live DB Tooling</Badge>}
        actions={
          <button
            onClick={() => setMessages(messages.slice(0, 1))}
            className="btn-secondary gap-1.5 text-xs"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Thread</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Prompt Library */}
        <Card className="lg:col-span-1 h-fit" padding="p-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-500 mb-3">
            Suggested Commands
          </h3>
          <div className="space-y-2">
            {SUGGESTED_PROMPTS.map((p, i) => (
              <button
                key={i}
                onClick={() => sendPrompt(p)}
                className="w-full text-left p-2.5 rounded-xl border border-zinc-200 hover:border-indigo-300 hover:bg-indigo-50/40 text-xs font-medium text-zinc-700 transition-colors"
              >
                {p}
              </button>
            ))}
          </div>
        </Card>

        {/* Conversational Workspace */}
        <Card className="lg:col-span-3 flex flex-col h-[68vh] min-h-[460px]" padding="p-0">
          <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
            {messages.map((m) => (
              <div key={m.id} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div
                  className={`max-w-[90%] sm:max-w-[80%] rounded-2xl p-4 text-sm ${
                    m.sender === 'user'
                      ? 'bg-zinc-950 text-white'
                      : 'bg-zinc-50 border border-zinc-200 text-zinc-900'
                  }`}
                >
                  <div className="flex items-start space-x-2.5">
                    {m.sender === 'bot' ? (
                      <Bot className="w-4 h-4 text-indigo-600 mt-0.5 shrink-0" />
                    ) : (
                      <User className="w-4 h-4 mt-0.5 shrink-0" />
                    )}
                    <div className="min-w-0 space-y-2.5 flex-1">
                      <p className="whitespace-pre-line leading-relaxed">{renderFormattedText(m.text)}</p>

                      {Array.isArray(m.data) && m.data.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                          {m.data.slice(0, 4).map((item, idx) => (
                            <div key={idx} className="bg-white border border-zinc-200 rounded-xl p-3 text-xs">
                              <p className="font-semibold text-zinc-950">{item.name}</p>
                              <p className="text-zinc-500">
                                {item.platform} • {item.niche}
                              </p>
                              <p className="text-indigo-700 font-medium mt-1">
                                {item.engagement_rate}% eng • est. ₹{(item.estimated_cost_inr || 4000).toLocaleString()}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {m.toolUsed && (
                        <div className="inline-flex items-center space-x-1.5 text-[11px] px-2 py-0.5 rounded bg-white border border-zinc-200 text-zinc-500">
                          <Terminal className="w-3 h-3" />
                          <span>{m.toolUsed}</span>
                        </div>
                      )}

                      {m.requiresConfirmation && m.proposedAction && (
                        <button
                          onClick={() => handleConfirm(m.id, m.proposedAction)}
                          className="w-full sm:w-auto inline-flex items-center justify-center space-x-1.5 px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold"
                        >
                          <CheckCircle className="w-4 h-4" />
                          <span>{m.proposedAction.label}</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex items-center space-x-2 text-xs text-zinc-500 px-2">
                <Sparkles className="w-4 h-4 text-indigo-600 animate-spin" />
                <span>Executing query against MongoDB...</span>
              </div>
            )}
            <div ref={endRef} />
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault()
              sendPrompt(input)
            }}
            className="p-4 border-t border-zinc-200 bg-white flex gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask Copilot to find creators, compare ROI, or draft a campaign..."
              className="input-field flex-1"
            />
            <button type="submit" disabled={!input.trim() || loading} className="btn-primary px-5">
              <Send className="w-4 h-4" />
            </button>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default CopilotPage
