import React, { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  Calendar as CalendarIcon, Plus, ChevronLeft, ChevronRight,
  Clock, MapPin, Users, Edit, Trash2, CheckCircle, AlertCircle
} from 'lucide-react'
import toast from 'react-hot-toast'

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [events, setEvents] = useState([])
  const [selectedDate, setSelectedDate] = useState(null)
  const [showEventModal, setShowEventModal] = useState(false)
  const [editingEvent, setEditingEvent] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchEvents()
  }, [])

  const fetchEvents = async () => {
    try {
      const response = await fetch('http://localhost:8000/api/events')
      const data = await response.json()
      
      if (data.success) {
        setEvents(data.data)
      }
    } catch (error) {
      console.error('Error fetching events:', error)
      toast.error('Failed to load events')
    } finally {
      setLoading(false)
    }
  }

  const createEvent = async (eventData) => {
    try {
      const response = await fetch('http://localhost:8000/api/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      })
      
      const data = await response.json()
      if (data.success) {
        setEvents(prev => [...prev, data.data])
        toast.success('Event created successfully!')
        setShowEventModal(false)
        setEditingEvent(null)
      }
    } catch (error) {
      console.error('Error creating event:', error)
      toast.error('Failed to create event')
    }
  }

  const updateEvent = async (eventId, eventData) => {
    try {
      const response = await fetch(`http://localhost:8000/api/events/${eventId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(eventData)
      })
      
      const data = await response.json()
      if (data.success) {
        setEvents(prev => prev.map(event => 
          event.id === eventId ? data.data : event
        ))
        toast.success('Event updated successfully!')
        setShowEventModal(false)
        setEditingEvent(null)
      }
    } catch (error) {
      console.error('Error updating event:', error)
      toast.error('Failed to update event')
    }
  }

  const deleteEvent = async (eventId) => {
    try {
      const response = await fetch(`http://localhost:8000/api/events/${eventId}`, {
        method: 'DELETE'
      })
      
      const data = await response.json()
      if (data.success) {
        setEvents(prev => prev.filter(event => event.id !== eventId))
        toast.success('Event deleted successfully!')
      }
    } catch (error) {
      console.error('Error deleting event:', error)
      toast.error('Failed to delete event')
    }
  }

  const getDaysInMonth = (date) => {
    const year = date.getFullYear()
    const month = date.getMonth()
    const firstDay = new Date(year, month, 1)
    const lastDay = new Date(year, month + 1, 0)
    const daysInMonth = lastDay.getDate()
    const startingDayOfWeek = firstDay.getDay()

    const days = []
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null)
    }
    
    // Add days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day))
    }
    
    return days
  }

  const getEventsForDate = (date) => {
    if (!date) return []
    const dateString = date.toISOString().split('T')[0]
    return events.filter(event => event.date === dateString)
  }

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev)
      newDate.setMonth(prev.getMonth() + direction)
      return newDate
    })
  }

  const EventModal = () => {
    const [formData, setFormData] = useState({
      title: editingEvent?.title || '',
      description: editingEvent?.description || '',
      date: editingEvent?.date || (selectedDate ? selectedDate.toISOString().split('T')[0] : ''),
      time: editingEvent?.time || '09:00',
      type: editingEvent?.type || 'meeting'
    })

    const handleSubmit = (e) => {
      e.preventDefault()
      
      if (editingEvent) {
        updateEvent(editingEvent.id, formData)
      } else {
        createEvent(formData)
      }
    }

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
        onClick={() => {
          setShowEventModal(false)
          setEditingEvent(null)
        }}
      >
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          className="bg-white rounded-2xl max-w-md w-full p-6"
          onClick={(e) => e.stopPropagation()}
        >
          <h3 className="text-2xl font-bold text-slate-900 mb-6">
            {editingEvent ? 'Edit Event' : 'Create New Event'}
          </h3>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Title</label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Event title"
                required
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={3}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                placeholder="Event description (optional)"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Date</label>
                <input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">Time</label>
                <input
                  type="time"
                  value={formData.time}
                  onChange={(e) => setFormData(prev => ({ ...prev, time: e.target.value }))}
                  className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Type</label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                <option value="meeting">Meeting</option>
                <option value="campaign">Campaign</option>
                <option value="deadline">Deadline</option>
                <option value="call">Call</option>
                <option value="event">Event</option>
              </select>
            </div>
            
            <div className="flex space-x-3 pt-4">
              <button
                type="button"
                onClick={() => {
                  setShowEventModal(false)
                  setEditingEvent(null)
                }}
                className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-lg hover:bg-slate-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg font-semibold hover:from-purple-700 hover:to-pink-700 transition-all"
              >
                {editingEvent ? 'Update' : 'Create'} Event
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    )
  }

  const EventCard = ({ event }) => {
    const getEventColor = (type) => {
      switch (type) {
        case 'campaign': return 'bg-purple-100 text-purple-700 border-purple-200'
        case 'deadline': return 'bg-red-100 text-red-700 border-red-200'
        case 'meeting': return 'bg-blue-100 text-blue-700 border-blue-200'
        case 'call': return 'bg-green-100 text-green-700 border-green-200'
        default: return 'bg-slate-100 text-slate-700 border-slate-200'
      }
    }

    return (
      <motion.div
        layout
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className={`p-3 rounded-lg border ${getEventColor(event.type)} mb-2`}
      >
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <h4 className="font-semibold text-sm">{event.title}</h4>
            <div className="flex items-center space-x-2 mt-1 text-xs opacity-75">
              <Clock className="w-3 h-3" />
              <span>{event.time}</span>
            </div>
            {event.description && (
              <p className="text-xs mt-1 opacity-75">{event.description}</p>
            )}
          </div>
          <div className="flex space-x-1 ml-2">
            <button
              onClick={() => {
                setEditingEvent(event)
                setShowEventModal(true)
              }}
              className="p-1 hover:bg-white/50 rounded"
            >
              <Edit className="w-3 h-3" />
            </button>
            <button
              onClick={() => deleteEvent(event.id)}
              className="p-1 hover:bg-white/50 rounded"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        </div>
      </motion.div>
    )
  }

  const days = getDaysInMonth(currentDate)
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ]
  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="container mx-auto max-w-7xl">
          <div className="animate-pulse space-y-8">
            <div className="h-8 bg-slate-200 rounded w-1/4"></div>
            <div className="h-96 bg-slate-200 rounded-2xl"></div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between mb-8"
        >
          <div>
            <h1 className="text-4xl font-bold text-slate-900 mb-2">Calendar</h1>
            <p className="text-xl text-slate-600">Manage your campaigns and events</p>
          </div>
          <button
            onClick={() => setShowEventModal(true)}
            className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-semibold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center space-x-2"
          >
            <Plus className="w-5 h-5" />
            <span>New Event</span>
          </button>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-slate-900">
                  {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
                </h2>
                <div className="flex space-x-2">
                  <button
                    onClick={() => navigateMonth(-1)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={() => navigateMonth(1)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-7 gap-1 mb-4">
                {dayNames.map(day => (
                  <div key={day} className="p-3 text-center text-sm font-semibold text-slate-600">
                    {day}
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-7 gap-1">
                {days.map((day, index) => {
                  const dayEvents = day ? getEventsForDate(day) : []
                  const isToday = day && day.toDateString() === new Date().toDateString()
                  const isSelected = selectedDate && day && day.toDateString() === selectedDate.toDateString()

                  return (
                    <motion.div
                      key={index}
                      whileHover={{ scale: day ? 1.02 : 1 }}
                      className={`min-h-[100px] p-2 border border-slate-200 cursor-pointer transition-all ${
                        day ? 'hover:bg-slate-50' : ''
                      } ${isToday ? 'bg-purple-50 border-purple-200' : ''} ${
                        isSelected ? 'bg-purple-100 border-purple-300' : ''
                      }`}
                      onClick={() => day && setSelectedDate(day)}
                    >
                      {day && (
                        <>
                          <div className={`text-sm font-semibold mb-1 ${
                            isToday ? 'text-purple-600' : 'text-slate-900'
                          }`}>
                            {day.getDate()}
                          </div>
                          <div className="space-y-1">
                            {dayEvents.slice(0, 2).map(event => (
                              <div
                                key={event.id}
                                className="text-xs p-1 rounded bg-purple-100 text-purple-700 truncate"
                              >
                                {event.title}
                              </div>
                            ))}
                            {dayEvents.length > 2 && (
                              <div className="text-xs text-slate-500">
                                +{dayEvents.length - 2} more
                              </div>
                            )}
                          </div>
                        </>
                      )}
                    </motion.div>
                  )
                })}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">
                {selectedDate ? 
                  `Events for ${selectedDate.toLocaleDateString()}` : 
                  'Upcoming Events'
                }
              </h3>
              
              <div className="space-y-3">
                {selectedDate ? (
                  getEventsForDate(selectedDate).length > 0 ? (
                    getEventsForDate(selectedDate).map(event => (
                      <EventCard key={event.id} event={event} />
                    ))
                  ) : (
                    <div className="text-center py-8 text-slate-500">
                      <CalendarIcon className="w-12 h-12 mx-auto mb-2 opacity-50" />
                      <p>No events for this date</p>
                      <button
                        onClick={() => setShowEventModal(true)}
                        className="text-purple-600 hover:text-purple-700 text-sm mt-2"
                      >
                        Create an event
                      </button>
                    </div>
                  )
                ) : (
                  events.slice(0, 5).map(event => (
                    <EventCard key={event.id} event={event} />
                  ))
                )}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-lg border border-slate-200 p-6">
              <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Stats</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Total Events</span>
                  <span className="font-semibold text-slate-900">{events.length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">This Month</span>
                  <span className="font-semibold text-slate-900">
                    {events.filter(event => {
                      const eventDate = new Date(event.date)
                      return eventDate.getMonth() === currentDate.getMonth() &&
                             eventDate.getFullYear() === currentDate.getFullYear()
                    }).length}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-600">Campaigns</span>
                  <span className="font-semibold text-slate-900">
                    {events.filter(event => event.type === 'campaign').length}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {showEventModal && <EventModal />}
        </AnimatePresence>
      </div>
    </div>
  )
}

export default Calendar