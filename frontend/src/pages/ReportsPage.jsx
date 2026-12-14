import React, { useEffect, useState } from 'react'
import { Download, FileBarChart } from 'lucide-react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'
import { Badge, Card, PageHeader } from '../components/ds'

const ReportsPage = () => {
  const [campaigns, setCampaigns] = useState([])
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([apiCall('/dashboard/company/campaigns'), apiCall('/analytics/overview')])
      .then(([camps, ov]) => {
        if (Array.isArray(camps)) setCampaigns(camps)
        if (ov?.success) setOverview(ov.data)
      })
      .finally(() => setLoading(false))
  }, [])

  const exportCSV = () => {
    const rows = [
      ['Campaign', 'Status', 'Budget (INR)', 'Spent (INR)', 'Reach', 'Engagement', 'ROI'],
      ...campaigns.map((c) => [
        `"${String(c.name || '').replace(/"/g, '""')}"`,
        c.status,
        c.budget,
        c.spent,
        c.reach,
        c.engagement,
        c.roi
      ])
    ]
    const csv = rows.map((r) => r.join(',')).join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `influencehub-executive-report-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    toast.success('Executive CSV report exported!')
  }

  const exportPDF = () => {
    const html = document.createElement('div')
    html.innerHTML = `<div style="font-family:Inter,Arial,sans-serif;padding:24px;">
      <h1>InfluenceHub Executive Report</h1>
      <p>Generated ${new Date().toLocaleDateString()} • Total Reach: ${overview?.total_reach?.toLocaleString() || 0}</p>
      <table style="width:100%;border-collapse:collapse;margin-top:16px;">
        <thead><tr><th align="left">Campaign</th><th align="left">Status</th><th align="left">Reach</th><th align="left">ROI</th></tr></thead>
        <tbody>${campaigns
          .map((c) => `<tr><td>${c.name}</td><td>${c.status}</td><td>${c.reach.toLocaleString()}</td><td>${c.roi}x</td></tr>`)
          .join('')}</tbody>
      </table>
    </div>`
    if (window.html2pdf) {
      window.html2pdf().from(html).save(`influencehub-report-${new Date().toISOString().slice(0, 10)}.pdf`)
      toast.success('PDF report generated!')
    } else {
      window.print()
    }
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
      <PageHeader
        title="Executive Reports"
        description="Stakeholder-ready campaign ROI, spend, and creator performance summaries"
        badge={<Badge variant="neutral">CSV &amp; PDF Ready</Badge>}
        actions={
          <>
            <button
              onClick={exportCSV}
              disabled={loading || campaigns.length === 0}
              className="btn-secondary gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Download className="w-4 h-4" />
              <span>Export CSV</span>
            </button>
            <button
              onClick={exportPDF}
              disabled={loading || campaigns.length === 0}
              className="btn-primary gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <FileBarChart className="w-4 h-4" />
              <span>Export PDF</span>
            </button>
          </>
        }
      />

      <Card>
        {loading ? (
          <p className="text-sm text-zinc-500 py-8 text-center">Loading report data...</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-zinc-200 text-zinc-500 text-xs uppercase">
                  <th className="py-3 pr-4">Campaign</th>
                  <th className="py-3 pr-4">Status</th>
                  <th className="py-3 pr-4">Budget</th>
                  <th className="py-3 pr-4">Spent</th>
                  <th className="py-3 pr-4">Reach</th>
                  <th className="py-3">ROI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 tabular-nums">
                {campaigns.map((c) => (
                  <tr key={c.id}>
                    <td className="py-3.5 pr-4 font-semibold text-zinc-950">{c.name}</td>
                    <td className="py-3.5 pr-4">
                      <Badge variant={c.status === 'active' ? 'success' : 'warning'}>{c.status}</Badge>
                    </td>
                    <td className="py-3.5 pr-4">₹{(c.budget || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 pr-4">₹{(c.spent || 0).toLocaleString('en-IN')}</td>
                    <td className="py-3.5 pr-4">{(c.reach || 0).toLocaleString()}</td>
                    <td className="py-3.5 font-semibold text-indigo-700">{c.roi}x</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </div>
  )
}

export default ReportsPage
