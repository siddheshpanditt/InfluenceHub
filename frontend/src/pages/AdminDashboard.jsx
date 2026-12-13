import React, { useState, useEffect } from 'react'
import { ShieldAlert, Users, FileText, Activity, CheckCircle, Ban } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadAdmin = async () => {
    setLoading(true)
    try {
      const res = await apiCall('/admin/overview')
      if (res.success) setOverview(res)
    } catch (err) {
      toast.error(err.message || 'Admin access required')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadAdmin()
  }, [])

  const toggleUser = async (userId, currentActive) => {
    try {
      const res = await apiCall(`/admin/users/${userId}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ is_active: !currentActive })
      })
      if (res.success) {
        toast.success(`User ${!currentActive ? 'activated' : 'suspended'}`)
        loadAdmin()
      }
    } catch (err) {
      toast.error(err.message || 'Action failed')
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600" />
      </div>
    )
  }

  if (!overview) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="modern-card p-8 max-w-md text-center">
          <ShieldAlert className="w-12 h-12 text-red-500 mx-auto mb-3" />
          <h2 className="text-xl font-bold text-slate-900 mb-2">Super Admin Access Required</h2>
          <p className="text-slate-600 text-sm">Sign in with an Admin account to view governance & audit logs.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900">Super Admin Console</h1>
          <p className="text-slate-600">Platform governance, user moderation, and security audit trail</p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          {Object.entries(overview.stats || {}).map(([k, v]) => (
            <div key={k} className="modern-card p-5">
              <p className="text-xs text-slate-500 uppercase tracking-wide">{k.replace('total_', '')}</p>
              <p className="text-2xl font-bold text-slate-900 mt-1">{v}</p>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <div className="modern-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Users className="w-5 h-5 text-indigo-600" />
              <h2 className="text-lg font-bold text-slate-900">Registered Accounts ({overview.users?.length || 0})</h2>
            </div>
            <div className="space-y-3 max-h-[420px] overflow-y-auto">
              {overview.users?.map((u) => (
                <div
                  key={u.id}
                  className="p-3.5 rounded-xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-slate-900 text-sm truncate">{u.name}</p>
                    <p className="text-xs text-slate-500 truncate">
                      {u.email} • <span className="capitalize font-medium text-indigo-600">{u.userType}</span>
                    </p>
                  </div>
                  <div className="flex items-center space-x-2 shrink-0">
                    <span
                      className={`px-2 py-0.5 rounded-full text-xs font-medium ${
                        u.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                      }`}
                    >
                      {u.is_active ? 'Active' : 'Suspended'}
                    </span>
                    {u.userType !== 'admin' && (
                      <button
                        onClick={() => toggleUser(u.id, u.is_active)}
                        className="px-2.5 py-1 rounded-lg border border-slate-300 text-xs font-medium hover:bg-slate-50 flex items-center space-x-1"
                      >
                        {u.is_active ? <Ban className="w-3 h-3 text-red-500" /> : <CheckCircle className="w-3 h-3 text-emerald-600" />}
                        <span>{u.is_active ? 'Suspend' : 'Restore'}</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="modern-card p-6">
            <div className="flex items-center space-x-2 mb-4">
              <Activity className="w-5 h-5 text-purple-600" />
              <h2 className="text-lg font-bold text-slate-900">Security Audit Trail</h2>
            </div>
            <div className="space-y-3 max-h-[420px] overflow-y-auto">
              {overview.audit_logs?.length === 0 ? (
                <p className="text-sm text-slate-500">No audit events recorded yet.</p>
              ) : (
                overview.audit_logs?.map((log) => (
                  <div key={log.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="flex items-center justify-between font-semibold text-slate-900 mb-1">
                      <span className="text-indigo-700">{log.action}</span>
                      <span className="text-slate-400">{new Date(log.created_at).toLocaleString()}</span>
                    </div>
                    <p className="text-slate-600">
                      Actor: {log.actor_email || log.actor_id || 'system'} • Resource: {log.resource_type}
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default AdminDashboard
