import React, { useState, useEffect } from 'react'
import { FileText, CreditCard, CheckCircle, Plus, ShieldCheck, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall, formatCurrency } from '../utils/api'
import { useAuth } from '../contexts/AuthContext'

const BillingContracts = () => {
  const { user } = useAuth()
  const [contracts, setContracts] = useState([])
  const [invoices, setInvoices] = useState([])
  const [gatewayStatus, setGatewayStatus] = useState({ mode: 'sandbox', razorpay_configured: false, stripe_configured: false })
  const [loading, setLoading] = useState(true)
  const [showNewContract, setShowNewContract] = useState(false)
  const [contractForm, setContractForm] = useState({
    campaign_name: '',
    influencer_name: '',
    amount: 25000,
    currency: 'INR',
    deliverables: '2 Instagram Reels, 3 Stories'
  })

  const loadData = async () => {
    setLoading(true)
    try {
      const [ctrRes, invRes] = await Promise.all([apiCall('/contracts'), apiCall('/invoices')])
      if (ctrRes.success) setContracts(ctrRes.data || [])
      if (invRes.success) {
        setInvoices(invRes.data || [])
        if (invRes.payment_gateways) setGatewayStatus(invRes.payment_gateways)
      }
    } catch (err) {
      toast.error(err.message || 'Failed to load contracts & billing')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadData()
  }, [])

  const handleCreateContract = async (e) => {
    e.preventDefault()
    try {
      const res = await apiCall('/contracts', {
        method: 'POST',
        body: JSON.stringify({
          ...contractForm,
          amount: Number(contractForm.amount),
          deliverables: contractForm.deliverables.split(',').map((s) => s.trim()).filter(Boolean)
        })
      })
      if (res.success) {
        toast.success('AI-assisted contract generated!')
        setShowNewContract(false)
        setContractForm({ campaign_name: '', influencer_name: '', amount: 5000, currency: 'INR', deliverables: '2 Instagram Reels, 3 Stories' })
        loadData()
      }
    } catch (err) {
      toast.error(err.message || 'Failed to create contract')
    }
  }

  const handleSignContract = async (id) => {
    try {
      const res = await apiCall(`/contracts/${id}/sign`, { method: 'POST' })
      if (res.success) {
        toast.success('Contract digitally signed!')
        loadData()
      }
    } catch (err) {
      toast.error(err.message || 'Could not sign contract')
    }
  }

  const handleSandboxCheckout = async (invoiceId, gateway) => {
    try {
      const res = await apiCall(`/invoices/${invoiceId}/sandbox-checkout`, {
        method: 'POST',
        body: JSON.stringify({ gateway })
      })
      if (res.success) {
        toast.success(res.message)
        loadData()
      }
    } catch (err) {
      toast.error(err.message || 'Sandbox checkout failed')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Contracts & Sandbox Billing</h1>
            <p className="text-slate-600">Digital agreements, milestone tracking, GST invoices & payment sandbox</p>
          </div>
          {user?.userType !== 'influencer' && (
            <button onClick={() => setShowNewContract(true)} className="btn-primary flex items-center justify-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Generate Contract</span>
            </button>
          )}
        </div>

        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm text-amber-900">
          <div className="flex items-center space-x-2">
            <ShieldCheck className="w-5 h-5 text-amber-600 shrink-0" />
            <span>
              <strong>Sandbox Mode Active:</strong> Razorpay/Stripe checkout generates sandbox payment intents without processing real funds until live keys are configured.
            </span>
          </div>
          <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-amber-200/70 self-start sm:self-auto">
            Razorpay: {gatewayStatus.razorpay_configured ? 'Configured' : 'Sandbox'} • Stripe: {gatewayStatus.stripe_configured ? 'Configured' : 'Sandbox'}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Contracts */}
          <div className="modern-card p-6">
            <div className="flex items-center space-x-2 mb-5">
              <FileText className="w-5 h-5 text-indigo-600" />
              <h2 className="text-xl font-bold text-slate-900">Creator Contracts ({contracts.length})</h2>
            </div>
            <div className="space-y-4">
              {contracts.length === 0 ? (
                <div className="p-6 text-center rounded-xl border border-dashed border-slate-200 bg-slate-50">
                  <p className="text-sm font-medium text-slate-700">No contracts yet</p>
                  <p className="text-xs text-slate-500 mt-1">
                    {user?.userType === 'influencer'
                      ? 'Brand collaboration contracts shared with you will appear here for digital e-sign.'
                      : 'Click "New Contract" above to generate an AI-assisted creator agreement.'}
                  </p>
                </div>
              ) : (
                contracts.map((c) => {
                  const isCreator = user?.userType === 'influencer'
                  const signedByMe = isCreator ? Boolean(c.influencer_signed) : Boolean(c.brand_signed)
                  return (
                    <div key={c.id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-slate-900">{c.campaign_name}</h3>
                          <p className="text-xs text-slate-500">
                            {c.brand_name} ↔ {c.influencer_name}
                          </p>
                        </div>
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                            c.status === 'signed'
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-amber-100 text-amber-700'
                          }`}
                        >
                          {c.status.replace('_', ' ')}
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 leading-relaxed bg-slate-50 p-3 rounded-lg">{c.terms}</p>
                      <div className="flex flex-wrap gap-1.5">
                        {c.deliverables?.map((d, i) => (
                          <span key={i} className="text-xs px-2 py-0.5 rounded bg-indigo-50 text-indigo-700">
                            {d}
                          </span>
                        ))}
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-sm">
                        <span className="font-bold text-slate-900 tabular-nums">
                          {formatCurrency(c.amount || 0)}
                        </span>
                        {c.status === 'signed' ? (
                          <span className="text-xs text-emerald-600 font-semibold">✓ Executed by both parties</span>
                        ) : signedByMe ? (
                          <span className="text-xs text-amber-700 font-semibold">✓ Signed by You (Awaiting Counterparty)</span>
                        ) : (
                          <button
                            onClick={() => handleSignContract(c.id)}
                            className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-semibold hover:bg-indigo-700 flex items-center space-x-1"
                          >
                            <CheckCircle className="w-3.5 h-3.5" />
                            <span>Sign Digitally</span>
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })
              )}
            </div>
          </div>

          {/* Invoices */}
          <div className="modern-card p-6">
            <div className="flex items-center space-x-2 mb-5">
              <CreditCard className="w-5 h-5 text-purple-600" />
              <h2 className="text-xl font-bold text-slate-900">Invoices & Payouts ({invoices.length})</h2>
            </div>
            <div className="space-y-4">
              {invoices.map((inv) => (
                <div key={inv.id} className="p-4 rounded-xl border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">{inv.invoice_number}</h3>
                      <p className="text-xs text-slate-500">Creator: {inv.recipient_name}</p>
                    </div>
                    <span
                      className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        inv.status === 'paid'
                          ? 'bg-emerald-100 text-emerald-700'
                          : inv.status === 'sandbox_authorized'
                          ? 'bg-blue-100 text-blue-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      {inv.status.replace('_', ' ')}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-2 text-xs bg-slate-50 p-3 rounded-lg">
                    <div>
                      <p className="text-slate-500">Subtotal</p>
                      <p className="font-semibold tabular-nums">{formatCurrency(inv.subtotal || 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">GST ({Math.round(inv.tax_rate * 100)}%)</p>
                      <p className="font-semibold tabular-nums">{formatCurrency(inv.tax_amount || 0)}</p>
                    </div>
                    <div>
                      <p className="text-slate-500">Total</p>
                      <p className="font-bold text-slate-900 tabular-nums">{formatCurrency(inv.total || 0)}</p>
                    </div>
                  </div>
                  {inv.status === 'pending' && user?.userType !== 'influencer' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => handleSandboxCheckout(inv.id, 'razorpay')}
                        className="flex-1 py-2 px-3 rounded-lg bg-indigo-600 text-white text-xs font-semibold hover:bg-indigo-700"
                      >
                        Razorpay Sandbox
                      </button>
                      <button
                        onClick={() => handleSandboxCheckout(inv.id, 'stripe')}
                        className="flex-1 py-2 px-3 rounded-lg border border-slate-300 text-slate-700 text-xs font-semibold hover:bg-slate-50"
                      >
                        Stripe Sandbox
                      </button>
                    </div>
                  )}
                  {inv.status === 'pending' && user?.userType === 'influencer' && (
                    <p className="text-xs text-slate-500">Awaiting Brand payout settlement</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>

        {showNewContract && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-slate-900">AI-Assisted Contract Draft</h3>
                <button onClick={() => setShowNewContract(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleCreateContract} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Campaign Name</label>
                  <input
                    type="text"
                    required
                    value={contractForm.campaign_name}
                    onChange={(e) => setContractForm((p) => ({ ...p, campaign_name: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Creator Name</label>
                  <input
                    type="text"
                    required
                    value={contractForm.influencer_name}
                    onChange={(e) => setContractForm((p) => ({ ...p, influencer_name: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Amount</label>
                    <input
                      type="number"
                      min="1"
                      required
                      value={contractForm.amount}
                      onChange={(e) => setContractForm((p) => ({ ...p, amount: e.target.value }))}
                      className="input-field"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-slate-700 mb-1">Currency</label>
                    <select
                      value={contractForm.currency}
                      onChange={(e) => setContractForm((p) => ({ ...p, currency: e.target.value }))}
                      className="input-field"
                    >
                      <option value="INR">INR (₹)</option>
                      <option value="USD">USD ($)</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Deliverables (comma-separated)</label>
                  <input
                    type="text"
                    required
                    value={contractForm.deliverables}
                    onChange={(e) => setContractForm((p) => ({ ...p, deliverables: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewContract(false)}
                    className="flex-1 py-2.5 border border-slate-300 rounded-lg text-slate-700"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn-primary py-2.5">
                    Create Contract
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default BillingContracts
