import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCheck, Trash2, X } from 'lucide-react'
import { useOSStore } from '../../store/useOSStore'
import { cn } from '../../utils/cn'
import { POPOVER_TRANSITION, REDUCED_TRANSITION } from '../../utils/motionPresets'

const CATEGORIES = ['All', 'Project Updates', 'Portfolio', 'Milestones', 'System'] as const

export const NotificationCenter: React.FC = () => {
  const open = useOSStore((s) => s.notificationCenterOpen)
  const setOpen = useOSStore((s) => s.setNotificationCenterOpen)
  const notifications = useOSStore((s) => s.notifications)
  const dismissNotification = useOSStore((s) => s.dismissNotification)
  const toggleNotificationRead = useOSStore((s) => s.toggleNotificationRead)
  const clearAllNotifications = useOSStore((s) => s.clearAllNotifications)
  const markAllNotificationsRead = useOSStore((s) => s.markAllNotificationsRead)
  const openApp = useOSStore((s) => s.openApp)
  const reducedMotion = useOSStore((s) => s.reducedMotion)

  const [filter, setFilter] = useState<string>('All')

  const now = new Date()
  const monthYear = now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
  const today = now.getDate()
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1).getDay()

  const visible =
    filter === 'All' ? notifications : notifications.filter((n) => n.category === filter)

  return (
    <AnimatePresence>
      {open && (
        <motion.aside
          initial={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
          animate={reducedMotion ? { opacity: 1 } : { opacity: 1, x: 0 }}
          exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 24 }}
          transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
          className="mac-glass fixed right-3 top-9 bottom-24 z-[8400] flex w-84 flex-col rounded-2xl border border-white/16 p-3.5 shadow-2xl"
          aria-label="Notification Centre"
        >
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-xs font-semibold tracking-wide text-slate-200 uppercase">
              Notification Centre
            </span>
            <div className="flex items-center gap-1">
              {notifications.length > 0 && (
                <>
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    title="Mark all read"
                    className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                  >
                    <CheckCheck className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={clearAllNotifications}
                    title="Clear all notifications"
                    className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="rounded-md p-1 text-slate-400 hover:bg-white/10 hover:text-white"
                aria-label="Close Notification Centre"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          {/* Compact Calendar Widget */}
          <div className="mb-3 rounded-xl border border-white/10 bg-white/5 p-2.5">
            <div className="mb-1.5 flex items-center justify-between text-[11px] font-semibold text-white">
              <span>{monthYear}</span>
              <span className="text-sky-400">Today: {today}</span>
            </div>
            <div className="grid grid-cols-7 gap-0.5 text-center text-[9.5px] text-slate-400">
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => (
                <div key={i} className="font-semibold">
                  {d}
                </div>
              ))}
              {Array.from({ length: firstDay }).map((_, i) => (
                <div key={`e-${i}`} />
              ))}
              {Array.from({ length: daysInMonth }).map((_, idx) => {
                const day = idx + 1
                const isToday = day === today
                return (
                  <div
                    key={day}
                    className={cn(
                      'rounded py-0.5 tabular-nums',
                      isToday ? 'bg-blue-600 font-bold text-white' : 'text-slate-300',
                    )}
                  >
                    {day}
                  </div>
                )
              })}
            </div>
          </div>

          {/* Category Filter */}
          <div className="mb-2.5 flex gap-1 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={cn(
                  'rounded-md px-2 py-0.5 text-[10.5px] whitespace-nowrap transition',
                  filter === cat
                    ? 'bg-blue-600 font-medium text-white'
                    : 'bg-white/8 text-slate-300 hover:bg-white/15',
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Notifications List */}
          <div className="mac-scroll flex-1 space-y-2 overflow-y-auto pr-0.5">
            {visible.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-400">
                No notifications in this category.
              </div>
            ) : (
              <AnimatePresence>
                {visible.map((n) => (
                  <motion.div
                    key={n.id}
                    layout={!reducedMotion}
                    initial={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={reducedMotion ? { opacity: 0 } : { opacity: 0, x: 16 }}
                    transition={reducedMotion ? REDUCED_TRANSITION : POPOVER_TRANSITION}
                    className="group relative rounded-xl border border-white/10 bg-white/6 p-3 transition hover:bg-white/10"
                  >
                    <button
                      type="button"
                      onClick={() => dismissNotification(n.id)}
                      className="absolute right-2 top-2 rounded p-0.5 text-slate-400 opacity-0 transition group-hover:opacity-100 hover:bg-white/15 hover:text-white"
                      aria-label={`Dismiss ${n.title}`}
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <div className="flex items-center justify-between pr-5">
                      <button
                        type="button"
                        onClick={() => toggleNotificationRead(n.id)}
                        title={n.read ? 'Mark as unread' : 'Mark as read'}
                        className="flex items-center gap-1.5 text-left text-xs font-semibold text-white"
                      >
                        {!n.read && (
                          <span className="h-1.5 w-1.5 rounded-full bg-blue-500" aria-label="Unread" />
                        )}
                        {n.title}
                      </button>
                      <span className="text-[10px] text-slate-400">{n.time}</span>
                    </div>
                    <p className="mt-1 text-[11.5px] leading-relaxed text-slate-300">{n.message}</p>
                    {n.appId && (
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false)
                          openApp(n.appId!, n.payload)
                        }}
                        className="mt-2 text-[11px] font-medium text-sky-400 hover:underline"
                      >
                        Open →
                      </button>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            )}
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  )
}
