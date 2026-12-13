import React from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from 'react-hot-toast'
import { AuthProvider, useAuth } from './contexts/AuthContext'
import { CampaignProvider } from './contexts/CampaignContext'
import Navbar from './components/Layout/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Register from './pages/Register'
import CreatorLogin from './pages/CreatorLogin'
import CreatorRegister from './pages/CreatorRegister'
import CampaignSetup from './pages/CampaignSetup'
import InfluencerSearch from './pages/InfluencerSearch'
import InfluencerDashboard from './pages/InfluencerDashboard'
import CompanyDashboard from './pages/CompanyDashboard'
import AgencyDashboard from './pages/AgencyDashboard'
import AdminDashboard from './pages/AdminDashboard'
import UnifiedDashboard from './pages/UnifiedDashboard'
import DashboardSelector from './components/UI/DashboardSelector'
import Marketplace from './pages/Marketplace'
import AITools from './pages/AITools'
import Calendar from './pages/Calendar'
import Analytics from './pages/Analytics'
import MessageCenter from './pages/MessageCenter'
import Portfolios from './pages/Portfolios'
import PortfolioDetail from './pages/PortfolioDetail'
import ProfileSettings from './pages/ProfileSettings'
import BillingContracts from './pages/BillingContracts'
import Chatbot from './components/AI/ChatBot'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-white">Loading...</div>
      </div>
    )
  }

  return isAuthenticated ? children : <Navigate to="/login" />
}

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth()
  return isAuthenticated ? <Navigate to="/" /> : children
}

const getRoleHome = (userType) => {
  if (userType === 'influencer') return '/influencer-dashboard'
  if (userType === 'agency') return '/agency-dashboard'
  if (userType === 'admin') return '/admin-dashboard'
  return '/company-dashboard'
}

const AppContent = () => {
  const { isAuthenticated, user } = useAuth()

  return (
    <div className="min-h-screen theme-gradient">
      {isAuthenticated && <Navbar />}
      <main>
        <Routes>
          <Route
            path="/"
            element={
              isAuthenticated ? <Navigate to={getRoleHome(user?.userType)} /> : <Home />
            }
          />
          <Route path="/dashboard" element={<ProtectedRoute><UnifiedDashboard /></ProtectedRoute>} />
          <Route path="/dashboard-selector" element={<ProtectedRoute><DashboardSelector /></ProtectedRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/creator-login" element={<PublicRoute><CreatorLogin /></PublicRoute>} />
          <Route path="/creator-register" element={<PublicRoute><CreatorRegister /></PublicRoute>} />
          <Route path="/setup" element={<ProtectedRoute><CampaignSetup /></ProtectedRoute>} />
          <Route path="/search" element={<ProtectedRoute><InfluencerSearch /></ProtectedRoute>} />
          <Route path="/campaign-setup" element={<ProtectedRoute><CampaignSetup /></ProtectedRoute>} />
          <Route path="/influencer-dashboard" element={<ProtectedRoute><InfluencerDashboard /></ProtectedRoute>} />
          <Route path="/company-dashboard" element={<ProtectedRoute><CompanyDashboard /></ProtectedRoute>} />
          <Route path="/agency-dashboard" element={<ProtectedRoute><AgencyDashboard /></ProtectedRoute>} />
          <Route path="/admin-dashboard" element={<ProtectedRoute><AdminDashboard /></ProtectedRoute>} />
          <Route path="/marketplace" element={<ProtectedRoute><Marketplace /></ProtectedRoute>} />
          <Route path="/ai-tools" element={<ProtectedRoute><AITools /></ProtectedRoute>} />
          <Route path="/calendar" element={<ProtectedRoute><Calendar /></ProtectedRoute>} />
          <Route path="/analytics" element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
          <Route path="/messages" element={<ProtectedRoute><MessageCenter /></ProtectedRoute>} />
          <Route path="/portfolios" element={<ProtectedRoute><Portfolios /></ProtectedRoute>} />
          <Route path="/portfolio/:id" element={<ProtectedRoute><PortfolioDetail /></ProtectedRoute>} />
          <Route path="/billing" element={<ProtectedRoute><BillingContracts /></ProtectedRoute>} />
          <Route path="/settings" element={<ProtectedRoute><ProfileSettings /></ProtectedRoute>} />
        </Routes>
      </main>
      {isAuthenticated && <Chatbot />}
      <Toaster position="top-right" />
    </div>
  )
}

function App() {
  return (
    <AuthProvider>
      <CampaignProvider>
        <Router>
          <AppContent />
        </Router>
      </CampaignProvider>
    </AuthProvider>
  )
}

export default App
