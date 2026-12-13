import React, { useState } from 'react'
import { User, Building2, MapPin, Phone, AtSign, Save, ShieldCheck } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'

const ProfileSettings = () => {
  const { user, updateProfile } = useAuth()
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    name: user?.name || '',
    company: user?.company || '',
    city: user?.city || '',
    phone: user?.phone || '',
    handle: user?.handle || '',
    niche: user?.niche || '',
    bio: user?.bio || ''
  })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    await updateProfile(formData)
    setSaving(false)
  }

  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">
        <div className="modern-card p-8">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-6 mb-6">
            <div className="flex items-center space-x-4 min-w-0">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-gradient-to-r from-indigo-600 to-purple-600 flex items-center justify-center text-white text-lg sm:text-xl font-bold shrink-0">
                {user?.name?.charAt(0) || 'U'}
              </div>
              <div className="min-w-0">
                <h1 className="text-xl sm:text-2xl font-bold text-slate-900 truncate">Account & Workspace Settings</h1>
                <p className="text-slate-600 text-sm truncate">{user?.email}</p>
              </div>
            </div>
            <span className="self-start sm:self-auto inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 whitespace-nowrap shrink-0">
              <ShieldCheck className="w-4 h-4" />
              <span>{user?.userType === 'company' ? 'Brand Workspace' : 'Creator Account'}</span>
            </span>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
                    className="input-field pl-10"
                  />
                </div>
              </div>

              {user?.userType === 'company' ? (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Company / Brand</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.company}
                      onChange={(e) => setFormData((p) => ({ ...p, company: e.target.value }))}
                      className="input-field pl-10"
                    />
                  </div>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-1.5">Primary Handle</label>
                  <div className="relative">
                    <AtSign className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={formData.handle}
                      onChange={(e) => setFormData((p) => ({ ...p, handle: e.target.value }))}
                      className="input-field pl-10"
                      placeholder="@yourhandle"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">City</label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData((p) => ({ ...p, city: e.target.value }))}
                    className="input-field pl-10"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Phone</label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData((p) => ({ ...p, phone: e.target.value }))}
                    className="input-field pl-10"
                  />
                </div>
              </div>
            </div>

            {user?.userType !== 'company' && (
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1.5">Content Niche</label>
                <input
                  type="text"
                  value={formData.niche}
                  onChange={(e) => setFormData((p) => ({ ...p, niche: e.target.value }))}
                  className="input-field"
                  placeholder="e.g., Sustainable Beauty & Skincare"
                />
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">Bio / Workspace Summary</label>
              <textarea
                rows={3}
                value={formData.bio}
                onChange={(e) => setFormData((p) => ({ ...p, bio: e.target.value }))}
                className="input-field"
                placeholder="Tell brands or creators about your focus..."
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center space-x-2 px-6 py-3 rounded-xl bg-gradient-to-r from-indigo-600 to-purple-600 text-white font-semibold shadow-md hover:shadow-lg disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Changes'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default ProfileSettings
