import React, { useState } from 'react';
import {
  X,
  Bell,
  CheckCircle2,
  FileText,
  Video,
  Volume2,
  Mail,
  Play
} from 'lucide-react';
import { NotificationItem } from '../../types/index.ts';
import { playDrozChime } from '../../utils/audio.ts';

interface NotificationCenterModalProps {
  notifications: NotificationItem[];
  onClose: () => void;
  onMarkAllAsRead: () => void;
  onMarkAsRead: (id: string) => void;
  soundEnabled: boolean;
  onToggleSound: (enabled: boolean) => void;
}

export const NotificationCenterModal: React.FC<NotificationCenterModalProps> = ({
  notifications,
  onClose,
  onMarkAllAsRead,
  onMarkAsRead,
  soundEnabled,
  onToggleSound
}) => {
  const [activeCategory, setActiveCategory] = useState<
    'all' | 'unread' | 'notes' | 'payment' | 'live_class'
  >('all');
  const [receiveNotifs, setReceiveNotifs] = useState(true);
  const [emailNotifs, setEmailNotifs] = useState(false);

  const filteredNotifications = notifications.filter(n => {
    if (activeCategory === 'unread') return !n.read;
    if (activeCategory === 'notes') return n.type === 'notes';
    if (activeCategory === 'payment') return n.type === 'payment';
    if (activeCategory === 'live_class') return n.type === 'live_class';
    return true;
  });

  const unreadCount = notifications.filter(n => !n.read).length;

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'notes':
        return <FileText className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'payment':
        return <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'live_class':
        return <Video className="w-4 h-4 text-[#1D63ED] dark:text-sky-400" />;
      default:
        return <Bell className="w-4 h-4 text-purple-600 dark:text-purple-400" />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="max-w-3xl w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-slate-900 dark:text-slate-100">
        <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#1D63ED]/10 text-[#1D63ED] dark:bg-sky-500/15 dark:text-sky-400 flex items-center justify-center">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#0B1E47] dark:text-white">Notifications</h2>
              <span className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                {unreadCount} unread update{unreadCount === 1 ? '' : 's'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllAsRead}
                className="text-xs text-[#1D63ED] dark:text-sky-400 hover:underline font-bold"
              >
                Mark all read
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-800 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Close notifications"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div className="md:col-span-7 space-y-4">
            <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-800 overflow-x-auto text-xs">
              {[
                { id: 'all', label: 'All' },
                { id: 'unread', label: `Unread (${unreadCount})` },
                { id: 'notes', label: 'Notes' },
                { id: 'payment', label: 'Payments' },
                { id: 'live_class', label: 'Live' }
              ].map(cat => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveCategory(cat.id as typeof activeCategory)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all shrink-0 ${
                    activeCategory === cat.id
                      ? 'bg-[#1D63ED] text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {filteredNotifications.length === 0 ? (
                <div className="p-8 text-center rounded-2xl bg-slate-50 dark:bg-slate-800/50 text-xs text-slate-500">
                  No notifications in this category.
                </div>
              ) : (
                filteredNotifications.map(item => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onMarkAsRead(item.id)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-start gap-3 ${
                      !item.read
                        ? 'bg-blue-50/50 dark:bg-slate-800/90 border-blue-200/80 dark:border-slate-700'
                        : 'bg-white dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 opacity-75'
                    }`}
                  >
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                      {getIcon(item.type)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="font-bold text-[#0B1E47] dark:text-white text-xs leading-snug">
                          {item.title}
                        </h4>
                        <span className="text-[10px] text-slate-500 shrink-0">{item.timestamp}</span>
                      </div>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          <div className="md:col-span-5 p-5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="font-bold text-[#0B1E47] dark:text-white text-xs uppercase tracking-wider">
              Notification Settings
            </h3>

            <div className="space-y-3 text-xs text-slate-700 dark:text-slate-300">
              <label className="flex items-center justify-between cursor-pointer">
                <span>Receive notifications</span>
                <input
                  type="checkbox"
                  checked={receiveNotifs}
                  onChange={e => setReceiveNotifs(e.target.checked)}
                  className="rounded border-slate-300 text-[#1D63ED] focus:ring-0 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-[#1D63ED] dark:text-sky-400" />
                  <span>Sound alerts</span>
                </span>
                <input
                  type="checkbox"
                  checked={soundEnabled}
                  onChange={e => onToggleSound(e.target.checked)}
                  className="rounded border-slate-300 text-[#1D63ED] focus:ring-0 w-4 h-4"
                />
              </label>

              <label className="flex items-center justify-between cursor-pointer">
                <span className="flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-amber-500" />
                  <span>Email notifications</span>
                </span>
                <input
                  type="checkbox"
                  checked={emailNotifs}
                  onChange={e => setEmailNotifs(e.target.checked)}
                  className="rounded border-slate-300 text-[#1D63ED] focus:ring-0 w-4 h-4"
                />
              </label>

              <div className="pt-3 border-t border-slate-200 dark:border-slate-700">
                <span className="text-[11px] text-slate-500 dark:text-slate-400 block mb-1">
                  Study Chime
                </span>
                <div className="flex items-center gap-2">
                  <select
                    disabled={!soundEnabled}
                    className="flex-1 px-2.5 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs disabled:opacity-50"
                  >
                    <option>Droz Chime (Gentle)</option>
                  </select>
                  <button
                    type="button"
                    disabled={!soundEnabled}
                    onClick={() => playDrozChime(0.3)}
                    className="px-2.5 py-1.5 rounded-lg bg-[#1D63ED] hover:bg-[#1650C5] disabled:opacity-40 text-white font-bold text-xs flex items-center gap-1"
                  >
                    <Play className="w-3 h-3 fill-current" />
                    <span>Test</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
