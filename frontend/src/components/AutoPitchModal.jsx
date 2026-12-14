import React, { useState, useEffect } from 'react'
import { X, Sparkles, Mail, Copy, ExternalLink, Send, RefreshCw, Youtube, Instagram } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

const AutoPitchModal = ({ creator, onClose }) => {
  const { user, isAuthenticated } = useAuth()
  const [brandName, setBrandName] = useState(user?.company || user?.name || 'Our Brand')
  const [productType, setProductType] = useState(creator?.niche || 'Creator Partnership')
  const [tone, setTone] = useState('friendly')
  const [recipientEmail, setRecipientEmail] = useState(creator?.contact_email || '')
  const [subject, setSubject] = useState(`Paid Collaboration Inquiry with ${creator?.name || 'Creator'}`)
  const [pitch, setPitch] = useState('')
  const [generating, setGenerating] = useState(false)
  const [sending, setSending] = useState(false)

  const generatePitch = async (selectedTone = tone) => {
    if (!creator) return
    setGenerating(true)
    try {
      const res = await apiCall('/ai/message-generator', {
        method: 'POST',
        body: JSON.stringify({
          influencer_name: creator.name,
          brand_name: brandName || 'Our Brand',
          product_type: productType || creator.niche || 'Campaign Partnership',
          tone: selectedTone,
          collaboration_type: 'paid creator partnership'
        })
      })
      if (res?.success && res.message) {
        setPitch(res.message)
      }
    } catch (err) {
      toast.error(err.message || 'Could not auto-write pitch')
    } finally {
      setGenerating(false)
    }
  }

  useEffect(() => {
    if (creator) {
      setRecipientEmail(creator.contact_email || '')
      setProductType(creator.niche || 'Creator Partnership')
      setSubject(`Collaboration Proposal: ${user?.company || 'Brand'} × ${creator.name}`)
      generatePitch('friendly')
    }
  }, [creator?.id])

  if (!creator) return null

  const igUrl = creator.social_links?.instagram || (creator.instagram_handle ? `https://www.instagram.com/${creator.instagram_handle}/` : null)
  const ytUrl = creator.social_links?.youtube || creator.official_url

  const gmailComposeUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(recipientEmail || '')}&su=${encodeURIComponent(subject)}&body=${encodeURIComponent(pitch)}`

  const copyPitch = () => {
    navigator.clipboard.writeText(pitch)
    toast.success('Auto-written pitch copied!')
  }

  const handleLogSend = async (e) => {
    e.preventDefault()
    if (!recipientEmail.trim()) {
      toast.error('Please enter or verify a contact email first')
      return
    }
    setSending(true)
    try {
      const res = await apiCall('/messages/send-email', {
        method: 'POST',
        body: JSON.stringify({
          email: recipientEmail.trim(),
          subject,
          message: pitch,
          brand_name: brandName,
          influencer_name: creator.name,
          influencer_id: creator.id
        })
      })
      if (res?.success) {
        toast.success('Outreach logged & sent!')
        onClose()
      }
    } catch (err) {
      toast.error(err.message || 'Failed to log outreach')
    } finally {
      setSending(false)
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white border border-zinc-200 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-5 border-b border-zinc-200 flex items-start justify-between gap-3 bg-[#F7F6F2]">
          <div className="flex items-center gap-3 min-w-0">
            {creator.avatar ? (
              <img
                src={creator.avatar}
                alt={creator.name}
                className="w-11 h-11 rounded-full object-cover border border-zinc-300 shrink-0"
              />
            ) : (
              <div className="w-11 h-11 rounded-full bg-zinc-950 text-white font-bold flex items-center justify-center shrink-0">
                {creator.name?.charAt(0)}
              </div>
            )}
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-base text-zinc-950 truncate">{creator.name}</h3>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-orange-100 text-orange-800 text-[10px] font-semibold">
                  <Sparkles className="w-3 h-3" />
                  Auto-Pitch Ready
                </span>
              </div>
              <div className="flex flex-wrap items-center gap-2 mt-1 text-xs">
                {ytUrl && (
                  <a
                    href={ytUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-red-600 hover:underline font-medium"
                  >
                    <Youtube className="w-3.5 h-3.5" />
                    <span>{creator.handle}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
                {igUrl && (
                  <a
                    href={igUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-pink-600 hover:underline font-medium"
                  >
                    <Instagram className="w-3.5 h-3.5" />
                    <span>@{creator.instagram_handle || 'Instagram'}</span>
                    <ExternalLink className="w-2.5 h-2.5" />
                  </a>
                )}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-900 hover:bg-zinc-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleLogSend} className="p-5 space-y-4">
          {/* Discovered Contact Email Status */}
          <div className="p-3 rounded-xl border border-zinc-200 bg-zinc-50 text-xs">
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="font-semibold text-zinc-800 flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-emerald-600" />
                Public Contact Email / Gmail
              </span>
              {creator.contact_email ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-semibold text-[10px]">
                  Detected in Creator Feed
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-zinc-200 text-zinc-700 font-medium text-[10px]">
                  Not Listed Publicly
                </span>
              )}
            </div>
            <input
              type="email"
              value={recipientEmail}
              onChange={(e) => setRecipientEmail(e.target.value)}
              placeholder="No public email found in bio — enter business email or message via IG/YouTube"
              className="input-field py-2 text-xs bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">Your Brand / Agency</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className="input-field py-2 text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-medium text-zinc-600 mb-1">Campaign Focus</label>
              <input
                type="text"
                value={productType}
                onChange={(e) => setProductType(e.target.value)}
                className="input-field py-2 text-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between gap-2 mb-1.5">
              <span className="text-[11px] font-medium text-zinc-600">Tone &amp; AI Auto-Write</span>
              <div className="inline-flex rounded-lg bg-zinc-100 p-0.5 text-[11px]">
                {['friendly', 'professional', 'casual'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setTone(t)
                      generatePitch(t)
                    }}
                    className={`px-2.5 py-1 rounded-md capitalize font-medium transition-colors ${
                      tone === t ? 'bg-zinc-950 text-white' : 'text-zinc-600 hover:text-zinc-950'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="input-field py-2 text-xs mb-2 font-medium"
              placeholder="Email Subject"
            />

            <div className="relative">
              <textarea
                rows={6}
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                className="input-field text-xs leading-relaxed"
                placeholder="Auto-writing personalized creator pitch..."
              />
              {generating && (
                <div className="absolute inset-0 bg-white/75 rounded-xl flex items-center justify-center text-xs font-medium text-zinc-700 gap-2">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Auto-writing pitch...</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={copyPitch}
              className="btn-secondary py-2 px-3 text-xs gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy</span>
            </button>
            <a
              href={gmailComposeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary py-2 px-3 text-xs gap-1.5 text-emerald-700 border-emerald-200 bg-emerald-50 hover:bg-emerald-100"
            >
              <Mail className="w-3.5 h-3.5" />
              <span>Open in Gmail</span>
              <ExternalLink className="w-3 h-3" />
            </a>
            {isAuthenticated && (
              <button
                type="submit"
                disabled={sending}
                className="flex-1 btn-primary py-2 px-4 text-xs gap-1.5"
              >
                <Send className="w-3.5 h-3.5" />
                <span>{sending ? 'Saving...' : 'Send & Log Outreach'}</span>
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  )
}

export default AutoPitchModal
