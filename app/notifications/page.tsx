'use client'
import { useEffect, useState } from 'react'
import Sidebar from '@/components/Sidebar'

interface Notification {
  id: string
  type: string
  title: string
  message: string
  isRead: boolean
  createdAt: string
}

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<Notification[]>([])
  const [unreadCount, setUnreadCount] = useState(0)

  const load = () => {
    fetch('/api/notifications').then(r => r.json()).then(data => {
      setNotifications(data.notifications)
      setUnreadCount(data.unreadCount)
    })
  }

  useEffect(() => { load() }, [])

  const markAllRead = async () => {
    await fetch('/api/notifications', { method: 'PATCH' })
    load()
  }

  const typeIcon = (type: string) => {
    switch (type) {
      case 'borrow_request': return '📨'
      case 'request_approved': return '✅'
      case 'request_rejected': return '❌'
      case 'return_reminder': return '⏰'
      case 'overdue': return '⚠️'
      case 'points_earned': return '🏆'
      default: return '🔔'
    }
  }

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime()
    const mins = Math.floor(diff / 60000)
    if (mins < 60) return `${mins}m ago`
    const hrs = Math.floor(mins / 60)
    if (hrs < 24) return `${hrs}h ago`
    const days = Math.floor(hrs / 24)
    return `${days}d ago`
  }

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar />
      <main className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <h1 className="text-2xl font-bold text-gray-800">
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">{unreadCount}</span>
            )}
          </h1>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="text-sm text-emerald-600 hover:text-emerald-800">
              Mark all as read
            </button>
          )}
        </div>

        {notifications.length === 0 ? (
          <div className="text-center py-16 text-gray-400">
            <div className="text-5xl mb-4">🔔</div>
            No notifications yet
          </div>
        ) : (
          <div className="space-y-2">
            {notifications.map(n => (
              <div
                key={n.id}
                className={`bg-white rounded-xl border p-4 flex items-start gap-3 ${
                  n.isRead ? 'border-gray-200' : 'border-emerald-300 bg-emerald-50/50'
                }`}
              >
                <span className="text-xl">{typeIcon(n.type)}</span>
                <div className="flex-1">
                  <div className="font-medium text-gray-800 text-sm">{n.title}</div>
                  <div className="text-sm text-gray-500">{n.message}</div>
                </div>
                <span className="text-xs text-gray-400 whitespace-nowrap">{timeAgo(n.createdAt)}</span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
