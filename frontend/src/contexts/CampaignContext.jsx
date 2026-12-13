import React, { createContext, useContext, useReducer, useEffect, useCallback } from 'react'
import toast from 'react-hot-toast'
import { apiCall } from '../utils/api'

const CampaignContext = createContext()

const campaignReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload }
    case 'SET_CAMPAIGN':
      return {
        ...state,
        currentCampaign: action.payload,
        campaigns: [action.payload, ...state.campaigns.filter((c) => c.id !== action.payload.id)]
      }
    case 'SET_CAMPAIGNS':
      return { ...state, campaigns: action.payload }
    case 'SET_MESSAGES':
      return { ...state, messages: action.payload }
    case 'UPDATE_MESSAGE_STATUS':
      return {
        ...state,
        messages: state.messages.map((msg) =>
          msg.id === action.payload.messageId
            ? {
                ...msg,
                status: action.payload.status,
                sent_at: action.payload.sent_at || new Date().toISOString(),
                open_rate: action.payload.open_rate ?? msg.open_rate
              }
            : msg
        )
      }
    case 'SET_ANALYTICS':
      return { ...state, analytics: action.payload }
    case 'SET_INFLUENCERS':
      return { ...state, influencers: action.payload }
    case 'SET_ERROR':
      return { ...state, error: action.payload }
    default:
      return state
  }
}

const initialState = {
  campaigns: [],
  currentCampaign: null,
  messages: [],
  analytics: null,
  influencers: [],
  loading: false,
  error: null
}

export const CampaignProvider = ({ children }) => {
  const [state, dispatch] = useReducer(campaignReducer, initialState)

  const setLoading = (loading) => dispatch({ type: 'SET_LOADING', payload: loading })

  const setError = (error) => {
    dispatch({ type: 'SET_ERROR', payload: error })
    if (error) {
      toast.error(error.message || 'An error occurred')
    }
  }

  const fetchCampaigns = useCallback(async () => {
    try {
      const campaigns = await apiCall('/campaigns')
      if (Array.isArray(campaigns)) {
        dispatch({ type: 'SET_CAMPAIGNS', payload: campaigns })
        if (campaigns.length > 0) {
          dispatch({ type: 'SET_CAMPAIGN', payload: campaigns[0] })
        }
      }
    } catch (error) {
      console.error('Error loading campaigns:', error)
    }
  }, [])

  useEffect(() => {
    fetchCampaigns()
  }, [fetchCampaigns])

  const createCampaign = async (brandSetup) => {
    setLoading(true)
    setError(null)
    try {
      const campaign = await apiCall('/campaigns', {
        method: 'POST',
        body: JSON.stringify(brandSetup)
      })
      dispatch({ type: 'SET_CAMPAIGN', payload: campaign })
      if (campaign?.influencers) {
        dispatch({ type: 'SET_INFLUENCERS', payload: campaign.influencers })
      }
      toast.success('Campaign created & saved to MongoDB!')
      return campaign
    } catch (error) {
      setError(error)
      return null
    } finally {
      setLoading(false)
    }
  }

  const generateMessages = async (campaignId) => {
    setLoading(true)
    try {
      const res = await apiCall(`/campaigns/${campaignId}/generate-messages`, {
        method: 'POST',
        body: JSON.stringify({})
      })
      const messages = res?.messages || []
      dispatch({ type: 'SET_MESSAGES', payload: messages })
      toast.success(`Generated ${messages.length} personalized messages!`)
      return messages
    } catch (error) {
      setError(error)
      return null
    } finally {
      setLoading(false)
    }
  }

  const sendMessage = async (messageId) => {
    try {
      toast.loading('Sending message...', { id: messageId })
      const result = await apiCall(`/messages/${messageId}/send`, {
        method: 'POST'
      })
      if (result.success) {
        dispatch({
          type: 'UPDATE_MESSAGE_STATUS',
          payload: {
            messageId,
            status: 'sent',
            sent_at: result.data?.sent_at,
            open_rate: result.data?.open_rate
          }
        })
        toast.success('Message sent & logged!', { id: messageId })
        return true
      }
    } catch (error) {
      toast.error(error.message || 'Failed to send message', { id: messageId })
    }
    return false
  }

  const bulkSendMessages = async (campaignId) => {
    setLoading(true)
    try {
      const result = await apiCall(`/campaigns/${campaignId}/messages/bulk-send`, {
        method: 'POST'
      })
      if (result.success) {
        const updatedMessages = state.messages.map((msg) =>
          msg.status === 'draft' ? { ...msg, status: 'sent', sent_at: new Date().toISOString() } : msg
        )
        dispatch({ type: 'SET_MESSAGES', payload: updatedMessages })
        toast.success(`Successfully sent ${result.sent_count} messages!`)
        return result.sent_count
      }
    } catch (error) {
      setError(error)
    } finally {
      setLoading(false)
    }
    return 0
  }

  const fetchAnalytics = async (campaignId) => {
    setLoading(true)
    try {
      const analytics = await apiCall(`/campaigns/${campaignId}/analytics`)
      dispatch({ type: 'SET_ANALYTICS', payload: analytics })
      return analytics
    } catch (error) {
      setError(error)
      return null
    } finally {
      setLoading(false)
    }
  }

  const searchInfluencers = async (filters = {}) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      Object.entries(filters).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') {
          params.append(k, v)
        }
      })
      const res = await apiCall(`/influencers?${params.toString()}`)
      const list = res?.data || []
      dispatch({ type: 'SET_INFLUENCERS', payload: list })
      return list
    } catch (error) {
      setError(error)
      return []
    } finally {
      setLoading(false)
    }
  }

  const value = {
    ...state,
    fetchCampaigns,
    createCampaign,
    generateMessages,
    sendMessage,
    bulkSendMessages,
    fetchAnalytics,
    searchInfluencers,
    setLoading,
    setError
  }

  return <CampaignContext.Provider value={value}>{children}</CampaignContext.Provider>
}

export const useCampaign = () => {
  const context = useContext(CampaignContext)
  if (context === undefined) {
    throw new Error('useCampaign must be used within a CampaignProvider')
  }
  return context
}
