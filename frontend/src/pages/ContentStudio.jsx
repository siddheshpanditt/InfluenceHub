import React, { useState, useEffect } from 'react'
import { FileEdit, Hash, Send, CheckCircle, XCircle, Radio, Plus } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'
import { Badge, Card, PageHeader } from '../components/ds'

const ContentStudio = () => {
  const [contentForm, setContentForm] = useState({
    type: 'post',
    topic: 'sustainable skincare',
    tone: 'engaging',
    platform: 'instagram'
  })
  const [generated, setGenerated] = useState(null)
  const [campaigns, setCampaigns] = useState([])
  const [selectedCampId, setSelectedCampId] = useState('')
  const [submissions, setSubmissions] = useState([])
  const [subForm, setSubForm] = useState({ title: '', content_url: '', caption: '', platform: 'instagram' })
  const [listening, setListening] = useState([])
  const [keyword, setKeyword] = useState('')

  const loadWorkspace = async () => {
    try {
      const [camps, sl] = await Promise.all([
        apiCall('/campaigns'),
        apiCall('/ai/social-listening')
      ])
      if (Array.isArray(camps) && camps.length > 0) {
        setCampaigns(camps)
        const cid = selectedCampId || camps[0].id
        setSelectedCampId(cid)
        const subRes = await apiCall(`/campaigns/${cid}/submissions`)
        setSubmissions(subRes.data || [])
      }
      if (sl.success) setListening(sl.data || [])
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadWorkspace()
  }, [])

  const generateDraft = async (e) => {
    e.preventDefault()
    try {
      const [cRes, hRes] = await Promise.all([
        apiCall('/ai/content-generator', { method: 'POST', body: JSON.stringify(contentForm) }),
        apiCall('/ai/hashtag-generator', {
          method: 'POST',
          body: JSON.stringify({ topic: contentForm.topic, niche: contentForm.topic, platform: contentForm.platform })
        })
      ])
      setGenerated({
        content: cRes.content,
        best_time: cRes.best_time,
        prediction: cRes.engagement_prediction,
        hashtags: hRes.hashtags || cRes.hashtags || []
      })
      toast.success('Content brief & hashtags generated!')
    } catch (err) {
      toast.error(err.message || 'Generation failed')
    }
  }

  const handleSubmitDeliverable = async (e) => {
    e.preventDefault()
    if (!selectedCampId) return toast.error('Create or select a campaign first')
    try {
      const res = await apiCall(`/campaigns/${selectedCampId}/submissions`, {
        method: 'POST',
        body: JSON.stringify(subForm)
      })
      if (res.success) {
        toast.success('Deliverable submitted for brand review!')
        setSubForm({ title: '', content_url: '', caption: '', platform: 'instagram' })
        const subRes = await apiCall(`/campaigns/${selectedCampId}/submissions`)
        setSubmissions(subRes.data || [])
      }
    } catch (err) {
      toast.error(err.message || 'Submission failed')
    }
  }

  const reviewSub = async (subId, status) => {
    try {
      await apiCall(`/campaigns/${selectedCampId}/submissions/${subId}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, feedback: status === 'approved' ? 'Approved for publishing' : 'Please revise CTA' })
      })
      toast.success(`Deliverable ${status.replace('_', ' ')}`)
      const subRes = await apiCall(`/campaigns/${selectedCampId}/submissions`)
      setSubmissions(subRes.data || [])
    } catch (err) {
      toast.error(err.message || 'Review failed')
    }
  }

  const addKeyword = async (e) => {
    e.preventDefault()
    if (!keyword.trim()) return
    try {
      const res = await apiCall('/ai/social-listening', {
        method: 'POST',
        body: JSON.stringify({ keyword, platform: 'instagram' })
      })
      if (res.success) {
        toast.success('Social tracker added to MongoDB')
        setKeyword('')
        loadWorkspace()
      }
    } catch (err) {
      toast.error(err.message || 'Failed to add tracker')
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto space-y-8">
      <PageHeader
        title="Content Studio & Approvals"
        description="AI content briefs, hashtag recommendations, deliverable approvals, and social listening"
        badge={<Badge variant="brand">Workflow Connected</Badge>}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* AI Content & Hashtag Generator */}
        <Card>
          <div className="flex items-center space-x-2 mb-4">
            <FileEdit className="w-5 h-5 text-indigo-600" />
            <h2 className="text-lg font-semibold text-zinc-950">AI Content Brief &amp; Caption Studio</h2>
          </div>
          <form onSubmit={generateDraft} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={contentForm.type}
                onChange={(e) => setContentForm((p) => ({ ...p, type: e.target.value }))}
                className="input-field"
              >
                <option value="post">Post</option>
                <option value="story">Story</option>
                <option value="caption">Caption</option>
              </select>
              <select
                value={contentForm.platform}
                onChange={(e) => setContentForm((p) => ({ ...p, platform: e.target.value }))}
                className="input-field"
              >
                <option value="instagram">Instagram</option>
                <option value="youtube">YouTube</option>
                <option value="tiktok">TikTok</option>
              </select>
              <select
                value={contentForm.tone}
                onChange={(e) => setContentForm((p) => ({ ...p, tone: e.target.value }))}
                className="input-field"
              >
                <option value="engaging">Engaging</option>
                <option value="professional">Professional</option>
                <option value="casual">Casual</option>
              </select>
            </div>
            <input
              type="text"
              required
              value={contentForm.topic}
              onChange={(e) => setContentForm((p) => ({ ...p, topic: e.target.value }))}
              placeholder="Campaign topic or product focus..."
              className="input-field"
            />
            <button type="submit" className="btn-primary w-full">
              Generate Brief &amp; Hashtags
            </button>
          </form>

          {generated && (
            <div className="mt-5 p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-3">
              <p className="text-sm text-zinc-800 whitespace-pre-line">{generated.content}</p>
              <div className="flex flex-wrap gap-1.5">
                {generated.hashtags.map((h, i) => (
                  <span key={i} className="inline-flex items-center text-xs px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                    <Hash className="w-3 h-3 mr-0.5" />
                    {h.replace(/^#/, '')}
                  </span>
                ))}
              </div>
              <p className="text-xs text-zinc-500">
                Optimal window: {generated.best_time} • {generated.prediction}
              </p>
            </div>
          )}
        </Card>

        {/* Deliverable Submission & Approval */}
        <Card>
          <div className="flex items-center justify-between mb-4 gap-2">
            <h2 className="text-lg font-semibold text-zinc-950">Deliverable Approvals</h2>
            {campaigns.length > 0 && (
              <select
                value={selectedCampId}
                onChange={async (e) => {
                  setSelectedCampId(e.target.value)
                  const subRes = await apiCall(`/campaigns/${e.target.value}/submissions`).catch(() => ({ data: [] }))
                  setSubmissions(subRes.data || [])
                }}
                className="input-field max-w-[200px] py-1.5 text-xs"
              >
                {campaigns.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            )}
          </div>

          <form onSubmit={handleSubmitDeliverable} className="space-y-3 mb-5 pb-5 border-b border-zinc-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                required
                value={subForm.title}
                onChange={(e) => setSubForm((p) => ({ ...p, title: e.target.value }))}
                placeholder="Deliverable title (e.g., Reel Draft v1)"
                className="input-field"
              />
              <input
                type="url"
                required
                value={subForm.content_url}
                onChange={(e) => setSubForm((p) => ({ ...p, content_url: e.target.value }))}
                placeholder="https://drive.google.com/..."
                className="input-field"
              />
            </div>
            <button type="submit" className="btn-secondary w-full gap-1.5">
              <Send className="w-3.5 h-3.5" />
              <span>Submit Deliverable for Approval</span>
            </button>
          </form>

          <div className="space-y-2.5 max-h-60 overflow-y-auto">
            {submissions.length === 0 ? (
              <p className="text-xs text-zinc-500 text-center py-6">No submissions for this campaign yet.</p>
            ) : (
              submissions.map((sub) => (
                <div key={sub.id} className="p-3 rounded-xl border border-zinc-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-zinc-900 truncate">{sub.title}</p>
                    <p className="text-zinc-500 truncate">{sub.influencer_name} • {sub.content_url}</p>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <Badge variant={sub.status === 'approved' ? 'success' : sub.status === 'changes_requested' ? 'danger' : 'warning'}>
                      {sub.status.replace('_', ' ')}
                    </Badge>
                    {sub.status === 'pending' && (
                      <>
                        <button onClick={() => reviewSub(sub.id, 'approved')} className="p-1 text-emerald-600 hover:bg-emerald-50 rounded" title="Approve">
                          <CheckCircle className="w-4 h-4" />
                        </button>
                        <button onClick={() => reviewSub(sub.id, 'changes_requested')} className="p-1 text-rose-600 hover:bg-rose-50 rounded" title="Request revision">
                          <XCircle className="w-4 h-4" />
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </Card>
      </div>

      {/* Social Listening */}
      <Card>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
          <div className="flex items-center space-x-2">
            <Radio className="w-5 h-5 text-indigo-600" />
            <div>
              <h2 className="text-lg font-semibold text-zinc-950">Social Listening &amp; Sentiment</h2>
              <p className="text-xs text-zinc-500">Tracked brand keywords and sample sentiment benchmarks</p>
            </div>
          </div>
          <form onSubmit={addKeyword} className="flex gap-2 w-full sm:w-auto">
            <input
              type="text"
              value={keyword}
              onChange={(e) => setKeyword(e.target.value)}
              placeholder="Track #hashtag or brand..."
              className="input-field sm:w-56"
            />
            <button type="submit" className="btn-primary gap-1 shrink-0">
              <Plus className="w-4 h-4" />
              <span>Track</span>
            </button>
          </form>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {listening.map((item) => (
            <div key={item.id} className="p-4 rounded-xl bg-zinc-50 border border-zinc-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-sm text-zinc-950">{item.keyword}</span>
                <Badge variant="neutral">{item.sample_source}</Badge>
              </div>
              <p className="text-xs text-zinc-600">
                {item.mentions_24h.toLocaleString()} mentions (24h) • {item.sentiment_positive}% positive
              </p>
              <div className="flex flex-wrap gap-1">
                {item.top_themes?.map((t, i) => (
                  <span key={i} className="text-[11px] px-2 py-0.5 rounded bg-white border border-zinc-200 text-zinc-600">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  )
}

export default ContentStudio
