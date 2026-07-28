import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Bell, 
  CheckCircle2, 
  AlertTriangle, 
  Mail, 
  RefreshCw,
  X,
  Radio
} from 'lucide-react';
import { OPD, UrgentNotification } from '../types';

interface NavbarProps {
  userName: string;
  userRole: string;
  opdList: OPD[];
  selectedOpdId: string;
  onOpdSelect: (opdId: string) => void;
  urgentNotifications: UrgentNotification[];
  onMarkNotificationRead: (notifId: string) => void;
  onOpenUrgentModal: () => void;
  isGasActive: boolean;
  onTriggerGasManual: () => void;
  isTriggering: boolean;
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
  isGasActive,
  onTriggerGasManual,
  isTriggering
}) => {
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const unreadCount = urgentNotifications.filter(n => !n.isRead).length;

  return (
    <header className="sticky top-0 z-40 bg-slate-900 border-b border-slate-800 text-white shadow-xl">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Brand & Logo */}
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 p-0.5 shadow-lg flex items-center justify-center">
              <div className="w-full h-full bg-slate-900 rounded-[10px] flex items-center justify-center">
                <ShieldCheck className="w-7 h-7 text-sky-400" />
              </div>
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-2xl font-bold tracking-tight bg-gradient-to-r from-white via-slate-100 to-sky-200 bg-clip-text text-transparent">
                  SiGantiRugi
                </h1>
                <span className="px-2 py-0.5 text-xs font-semibold rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                  v2.6 GAS Sync
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium">
                Sistem Pengingat & Tindak Lanjut Temuan Kerugian Daerah
              </p>
            </div>
          </div>

          {/* Center / Right Control Panel */}
          <div className="flex items-center space-x-3">
            
            {/* Quick Trigger Status Indicator */}
            <div className="hidden lg:flex items-center space-x-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700 text-xs">
              <span className="relative flex h-2.5 w-2.5">
                <span className={`absolute inline-flex h-full w-full rounded-full opacity-75 ${isGasActive ? 'animate-ping bg-emerald-400' : 'bg-slate-500'}`}></span>
                <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${isGasActive ? 'bg-emerald-500' : 'bg-slate-500'}`}></span>
              </span>
              <span className="text-slate-300">GAS: <strong className={isGasActive ? 'text-emerald-400' : 'text-slate-400'}>{isGasActive ? 'Terhubung' : 'Tidak Terhubung'}</strong></span>
              <button 
                onClick={onTriggerGasManual}
                disabled={isTriggering}
                title="Jalankan Penguji Pengingat Otomatis Sekarang"
                className="ml-2 p-1 hover:bg-slate-700 text-sky-400 rounded transition flex items-center space-x-1"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTriggering ? 'animate-spin' : ''}`} />
                <span>Test Email</span>
              </button>
            </div>

            {/* User Badge */}
            <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
              <ShieldCheck className="w-4 h-4 text-sky-400" />
              <span className="text-xs text-slate-300 font-medium">{userName}</span>
              <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 uppercase">{userRole}</span>
            </div>

            {/* Push Notification Bell */}
            <div className="relative">
              <button
                onClick={() => setShowNotifMenu(!showNotifMenu)}
                className="relative p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg transition border border-slate-700/60"
                title="Pemberitahuan Mendesak / Urgent Alerts"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center animate-pulse border-2 border-slate-900">
                    {unreadCount}
                  </span>
                )}
              </button>

              {/* Notification Popover */}
              {showNotifMenu && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 bg-slate-900 border border-slate-700 rounded-xl shadow-2xl z-50 text-slate-200 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-800 border-b border-slate-700 flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Radio className="w-4 h-4 text-rose-400 animate-pulse" />
                      <span className="font-semibold text-sm text-white">Pemberitahuan Mendesak</span>
                    </div>
                    <button 
                      onClick={() => setShowNotifMenu(false)} 
                      className="text-slate-400 hover:text-white"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="max-h-80 overflow-y-auto divide-y divide-slate-800">
                    {urgentNotifications.length === 0 ? (
                      <div className="p-6 text-center text-slate-500 text-xs">
                        Tidak ada pemberitahuan mendesak.
                      </div>
                    ) : (
                      urgentNotifications.map((notif) => (
                        <div 
                          key={notif.id}
                          className={`p-3 text-xs hover:bg-slate-800/80 transition cursor-pointer ${
                            !notif.isRead ? 'bg-slate-800/40 border-l-4 border-rose-500' : ''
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
                            <span className="text-[10px] text-slate-500">{notif.tglDibuat}</span>
                          </div>
                          <h4 className="font-semibold text-slate-100 mt-1">{notif.judul}</h4>
                          <p className="text-slate-400 mt-0.5 line-clamp-2">{notif.pesan}</p>
                          <div className="mt-2 text-[10px] text-sky-400 font-medium">
                            {notif.noLhp} • {notif.opdNama}
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="p-2 bg-slate-800/60 border-t border-slate-700 text-center">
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
