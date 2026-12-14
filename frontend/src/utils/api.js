// Utility functions for API calls and data formatting

export const formatNumber = (num) => {
  if (num === null || num === undefined) return '0'
  if (num >= 1000000) {
    return (num / 1000000).toFixed(1) + 'M'
  }
  if (num >= 1000) {
    return (num / 1000).toFixed(1) + 'K'
  }
  return num.toString()
}

export const formatCurrency = (amount, currency = 'INR') => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: 0
  }).format(amount || 0)
}

export const formatDate = (dateString) => {
  if (!dateString) return ''
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatPercentage = (value) => {
  return `${((value || 0) * 100).toFixed(1)}%`
}

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api'

export const getAuthToken = () => localStorage.getItem('icy-token')

export const authHeaders = (extra = {}) => {
  const token = getAuthToken()
  return {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...extra
  }
}

export const apiCall = async (endpoint, options = {}) => {
  const normalized = endpoint.startsWith('/') ? endpoint : `/${endpoint}`
  const url = `${API_BASE_URL}${normalized}`
  const config = {
    ...options,
    headers: authHeaders(options.headers || {})
  }

  const response = await fetch(url, config)
  let data = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const errorMessage =
      data?.detail || data?.message || `Request failed (${response.status})`
    const error = new Error(errorMessage)
    error.status = response.status
    throw error
  }

  return data
}
