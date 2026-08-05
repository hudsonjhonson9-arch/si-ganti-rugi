import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Bell, 
  X,
  Radio,
  Sun,
  Moon,
  Settings,
  LogOut
} from 'lucide-react';
import { OPD, UrgentNotification } from '../types';
import { useTheme } from '../theme';

interface NavbarProps {
  userName: string;
  userRole: string;
  opdList: OPD[];
  selectedOpdId: string;
  onOpdSelect: (opdId: string) => void;
  urgentNotifications: UrgentNotification[];
  onMarkNotificationRead: (notifId: string) => void;
  onOpenUrgentModal: () => void;
  onOpenSettings: () => void;
  onLogout: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  userName,
  userRole,
  opdList,
  selectedOpdId,
  onOpdSelect,
  urgentNotifications,
  onMarkNotificationRead,
  onOpenUrgentModal,
  onOpenSettings,
  onLogout
}) => {
  const { theme, toggleTheme } = useTheme();
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const unreadCount = urgentNotifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 bg-[var(--surface)] border-b border-[var(--border)] text-[var(--text-primary)] shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand & Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-[var(--bg-primary)] rounded-[10px] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7 text-sky-400" />
              </div>
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-indigo-600 to-sky-500 bg-clip-text text-transparent">
                SiGantiRugi
              </h1>
              <p className="text-xs text-[var(--text-muted)] font-medium">
                Sistem Pengingat & Tindak Lanjut Temuan Kerugian Daerah
              </p>
            </div>
          </div>

          {/* Right Control Panel */}
          <div className="flex items-center space-x-3">
            
            {/* Theme Toggle */}
            <button
              onClick={toggleTheme}
              className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-lg transition border border-[var(--border)]"
              title={theme === 'dark' ? 'Mode Terang' : 'Mode Gelap'}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Settings (Admin Only) */}
            {userRole === 'admin' && (
              <button
                onClick={onOpenSettings}
                className="p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-lg transition border border-[var(--border)]"
                title="Pengaturan Jangka Waktu"
              >
                <Settings className="w-5 h-5" />
              </button>
            )}

            {/* User Badge */}
            <div className="flex items-center gap-2 bg-[var(--bg-tertiary)] px-3 py-1.5 rounded-lg border border-[var(--border)]">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span className="text-xs text-[var(--text-secondary)] font-medium">{userName}</span>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 uppercase">{userRole}</span>
            </div>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="p-2 text-[var(--text-muted)] hover:text-rose-400 hover:bg-rose-500/10 rounded-lg transition border border-[var(--border)]"
              title="Keluar"
            >
              <LogOut className="w-5 h-5" />
            </button>

            {/* Push Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 text-[var(--text-muted)] hover:text-[var(--text-primary)] hover:bg-[var(--bg-tertiary)] rounded-lg transition border border-[var(--border)]"
                title="Pemberitahuan Mendesak / Urgent Alerts"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse border-2 border-[var(--bg-primary)]">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-[var(--surface)] border border-[var(--border)] rounded-xl shadow-2xl z-50 text-[var(--text-secondary)] overflow-hidden">
                  <div className="px-4 py-3 bg-[var(--bg-tertiary)] border-b border-[var(--border)] flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
                      <span className="font-semibold text-sm text-[var(--text-primary)]">Pemberitahuan Mendesak</span>
                    </div>
                    <button 
                      onClick={() => setShowNotifMenu(false)} 
                      className="text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-[var(--border)]">
                    {urgentNotifications.length === 0 ? (
                      <div className="p-6 text-center text-[var(--text-muted)] text-xs">
                        Tidak ada pemberitahuan mendesak.
                      </div>
                    ) : (
                      urgentNotifications.map((notif) => (
                        <div 
                          key={notif.id}
                          className={`p-3 text-xs hover:bg-[var(--bg-tertiary)]/80 transition cursor-pointer ${
                            !notif.isRead ? 'bg-[var(--bg-tertiary)]/40 border-l-4 border-rose-500' : ''
                          }`}
                          onClick={() => {
                            onMarkNotificationRead(notif.id);
                          }}
                        >
                          <div className="flex items-start justify-between">
                            <span className={`px-2 py-0.5 text-[10px] rounded font-semibold ${
                              notif.tingkatUrget === 'Kritis' ? 'bg-rose-950 text-rose-300 border border-rose-800' :
                              notif.tingkatUrget === 'Tinggi' ? 'bg-amber-950 text-amber-300 border border-amber-800' :
                              'bg-blue-950 text-blue-300 border border-blue-800'
                            }`}>
                              {notif.tingkatUrget}
                            </span>
                            <span className="text-[10px] text-[var(--text-muted)]">{notif.tglDibuat}</span>
                          </div>
                          <h4 className="font-semibold text-[var(--text-primary)] mt-1">{notif.judul}</h4>
                          <p className="text-[var(--text-muted)] mt-0.5 line-clamp-2">{notif.pesan}</p>
                          <div className="mt-2 text-[10px] text-sky-400 font-medium">
                            {notif.noLhp} • {notif.opdNama}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-2 bg-[var(--bg-tertiary)]/60 border-t border-[var(--border)] text-center">
                    <button 
                      onClick={() => {
                        setShowNotifMenu(false);
                        onOpenUrgentModal();
                      }}
                      className="text-xs text-sky-400 hover:text-sky-300 font-medium py-1 w-full"
                    >
                      Kelola Semua Notifikasi & Kirim Alert Push
                    </button>
                  </div>
                </div>
              )}
            </div>

          </div>
        </div>
      </div>
    </header>
  );
};
