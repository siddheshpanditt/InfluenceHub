import React, { useState, useEffect } from 'react'
import { Building2, Plus, Users, IndianRupee, TrendingUp, Mail, X } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall, formatCurrency } from '../utils/api'

const AgencyDashboard = () => {
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({
    brand_name: '',
    industry: '',
    monthly_retainer: 25000,
    contact_email: ''
  })

  const loadClients = async () => {
    setLoading(true)
    try {
      const res = await apiCall('/agency/clients')
      if (res.success) setClients(res.data || [])
    } catch (err) {
      toast.error(err.message || 'Could not load agency clients')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadClients()
  }, [])

  const handleAddClient = async (e) => {
    e.preventDefault()
    try {
      const res = await apiCall('/agency/clients', {
        method: 'POST',
        body: JSON.stringify({ ...form, monthly_retainer: Number(form.monthly_retainer) })
      })
      if (res.success) {
        toast.success('Brand client added!')
        setShowAdd(false)
        setForm({ brand_name: '', industry: '', monthly_retainer: 2500, contact_email: '' })
        loadClients()
      }
    } catch (err) {
      toast.error(err.message || 'Failed to add client')
    }
  }

  const totalRetainer = clients.reduce((sum, c) => sum + (c.monthly_retainer || 0), 0)
  const totalCreators = clients.reduce((sum, c) => sum + (c.total_creators || 0), 0)
  const totalCampaigns = clients.reduce((sum, c) => sum + (c.active_campaigns || 0), 0)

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
            <h1 className="text-3xl font-bold text-slate-900">Agency Command Center</h1>
            <p className="text-slate-600">Manage multiple client brands, retainers, and creator rosters</p>
          </div>
          <button onClick={() => setShowAdd(true)} className="btn-primary flex items-center justify-center space-x-2">
            <Plus className="w-4 h-4" />
            <span>Add Brand Client</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
          <div className="modern-card p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Active Brand Clients</p>
              <p className="text-2xl font-bold text-slate-900">{clients.length}</p>
            </div>
            <Building2 className="w-8 h-8 text-indigo-600" />
          </div>
          <div className="modern-card p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Monthly Retainers (INR)</p>
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{formatCurrency(totalRetainer)}</p>
            </div>
            <IndianRupee className="w-8 h-8 text-emerald-600" />
          </div>
          <div className="modern-card p-6 flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-600">Managed Creators / Campaigns</p>
              <p className="text-2xl font-bold text-slate-900">
                {totalCreators} / {totalCampaigns}
              </p>
            </div>
            <Users className="w-8 h-8 text-purple-600" />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clients.map((client) => (
            <div key={client.id} className="modern-card p-6">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="text-lg font-bold text-slate-900">{client.brand_name}</h3>
                  <p className="text-sm text-slate-500">{client.industry}</p>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-700">
                  {client.status}
                </span>
              </div>
              <div className="space-y-2 text-sm text-slate-700 mb-4">
                <div className="flex justify-between">
                  <span className="text-slate-500">Retainer:</span>
                  <span className="font-semibold tabular-nums">{formatCurrency(client.monthly_retainer || 0)}/mo</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Campaigns:</span>
                  <span className="font-semibold">{client.active_campaigns}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Assigned Creators:</span>
                  <span className="font-semibold">{client.total_creators}</span>
                </div>
              </div>
              <div className="pt-3 border-t border-slate-100 flex items-center text-xs text-slate-500">
                <Mail className="w-3.5 h-3.5 mr-1.5" />
                <span className="truncate">{client.contact_email}</span>
              </div>
            </div>
          ))}
        </div>

        {showAdd && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl max-w-md w-full p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-slate-900">Add Brand Client</h3>
                <button onClick={() => setShowAdd(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-5 h-5" />
                </button>
              </div>
              <form onSubmit={handleAddClient} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Brand Name</label>
                  <input
                    type="text"
                    required
                    value={form.brand_name}
                    onChange={(e) => setForm((p) => ({ ...p, brand_name: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Industry</label>
                  <input
                    type="text"
                    required
                    value={form.industry}
                    onChange={(e) => setForm((p) => ({ ...p, industry: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Monthly Retainer (₹ INR)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.monthly_retainer}
                    onChange={(e) => setForm((p) => ({ ...p, monthly_retainer: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1">Contact Email</label>
                  <input
                    type="email"
                    required
                    value={form.contact_email}
                    onChange={(e) => setForm((p) => ({ ...p, contact_email: e.target.value }))}
                    className="input-field"
                  />
                </div>
                <div className="flex space-x-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowAdd(false)}
                    className="flex-1 py-2.5 border border-slate-300 rounded-lg text-slate-700"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn-primary py-2.5">
                    Save Client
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

export default AgencyDashboard
