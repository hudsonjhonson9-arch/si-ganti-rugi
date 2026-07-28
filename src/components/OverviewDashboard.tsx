import React from 'react';
import { 
  MailCheck, 
  AlertOctagon, 
  Clock, 
  DollarSign, 
  FileSpreadsheet, 
  RefreshCw, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  ArrowUpRight,
  ShieldAlert,
  Send,
  Database
} from 'lucide-react';
import { AuditFinding, LogVerifikasiHarian, LogEmail, ExecutiveSummaryStats, SmtpConfig } from '../types';

interface OverviewDashboardProps {
  stats: ExecutiveSummaryStats;
  dailyLogs: LogVerifikasiHarian[];
  recentEmailLogs: LogEmail[];
  smtpConfig: SmtpConfig;
  onTriggerEmailCron: () => void;
  isTriggering: boolean;
  onNavigateTab: (tab: string) => void;
  onOpenFailureAlert: (log: LogEmail) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({
  stats,
  dailyLogs,
  recentEmailLogs,
  smtpConfig,
  onTriggerEmailCron,
  isTriggering,
  onNavigateTab,
  onOpenFailureAlert
}) => {
  const latestDailyLog = dailyLogs[0];
  const failedEmailLogs = recentEmailLogs.filter(l => l.status === 'Gagal');

  const formatRp = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  return (
    <div className="space-y-6">
      
      {/* Top Banner: Status Server GAS & Cron Auto Reminder */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 text-white shadow-xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start space-x-4">
            <div className="p-3 bg-blue-600/20 text-blue-400 rounded-xl border border-blue-500/30">
              <Database className="w-8 h-8" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="text-lg font-bold text-white">Monitoring Otomatisasi Google Apps Script (GAS) & Gmail SMTP</h2>
                <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  Terhubung
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1">
                Protokol SMTP: <strong className="text-sky-300">{smtpConfig.smtpHost}:{smtpConfig.smtpPort}</strong> ({smtpConfig.smtpUser}) | Sync Sheet Terakhir: <span className="text-slate-400">{smtpConfig.lastSheetSyncTime}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={onTriggerEmailCron}
              disabled={isTriggering}
              className="px-4 py-2.5 bg-gradient-to-r from-blue-600 to-sky-600 hover:from-blue-500 hover:to-sky-500 text-white rounded-xl text-xs font-semibold shadow-lg transition flex items-center space-x-2 disabled:opacity-50"
            >
              <RefreshCw className={`w-4 h-4 ${isTriggering ? 'animate-spin' : ''}`} />
              <span>{isTriggering ? 'Mengirim Email...' : 'Jalankan Pengingat Sekarang'}</span>
            </button>
            <button
              onClick={() => onNavigateTab('gas_logs')}
              className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 rounded-xl text-xs font-medium transition"
            >
              Konfigurasi GAS
            </button>
          </div>
        </div>
      </div>

      {/* Failure Alert Warning Banner if technical failure occurred */}
      {failedEmailLogs.length > 0 && (
        <div className="bg-rose-950/80 border-2 border-rose-600 rounded-2xl p-4 text-rose-100 flex items-start justify-between shadow-lg">
          <div className="flex items-start space-x-3">
            <ShieldAlert className="w-6 h-6 text-rose-400 flex-shrink-0 mt-0.5 animate-bounce" />
            <div>
              <h3 className="font-bold text-sm text-white">
                🚨 Deteksi Kendala Teknis Pengiriman Email! ({failedEmailLogs.length} Pengiriman Gagal)
              </h3>
              <p className="text-xs text-rose-200 mt-0.5">
                Sistem mendeteksi adanya kegagalan SMTP / mailbox penuh pada penerima. Notifikasi otomatis telah dikirim ke Admin.
              </p>
              <div className="mt-2 text-xs font-mono bg-rose-900/60 p-2 rounded border border-rose-700 text-rose-200">
                Penerima: {failedEmailLogs[0].penerimaEmail} — Reason: {failedEmailLogs[0].pesanLog}
              </div>
            </div>
          </div>
          <button
            onClick={() => onOpenFailureAlert(failedEmailLogs[0])}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white text-xs font-semibold rounded-lg shadow shrink-0"
          >
            Lihat Solusi
          </button>
        </div>
      )}

      {/* 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Card 1: Email Delivery Status Today */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Pengiriman Email Hari Ini</span>
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Send className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-extrabold text-slate-900">
              {latestDailyLog ? latestDailyLog.jumlahEmailTerkirim : 0} <span className="text-xs font-normal text-slate-500">Terkirim</span>
            </div>
            {latestDailyLog && latestDailyLog.jumlahEmailGagal > 0 ? (
              <span className="text-xs font-bold text-rose-600 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200">
                {latestDailyLog.jumlahEmailGagal} Gagal
              </span>
            ) : (
              <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                100% Sukses
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Status Harian: <strong className={latestDailyLog?.statusLog === 'Lengkap' ? 'text-emerald-600' : 'text-amber-600'}>{latestDailyLog?.statusLog || 'Normal'}</strong>
          </p>
        </div>

        {/* Card 2: Total Active Audit Findings */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Temuan Audit</span>
            <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-extrabold text-slate-900">{stats.totalFindings}</div>
            <span className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full">
              {stats.totalSelesai} Selesai (Sesuai)
            </span>
          </div>
          <div className="w-full bg-slate-100 h-2 rounded-full mt-3 overflow-hidden">
            <div 
              className="bg-emerald-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${stats.persentasePenyelesaian}%` }}
            ></div>
          </div>
        </div>

        {/* Card 3: Financial Loss Recovery */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Pemulihan Kerugian Daerah</span>
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <DollarSign className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-2">
            <div className="text-lg font-bold text-emerald-700">{formatRp(stats.totalRupiahDisetor)}</div>
            <div className="text-xs text-slate-500 mt-0.5">
              dari Target Rekomendasi {formatRp(stats.totalRupiahRekomendasi)}
            </div>
          </div>
          <span className="inline-block mt-2 text-xs font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
            {stats.persentasePemulihanKeuangan.toFixed(1)}% Keuangan Disetor
          </span>
        </div>

        {/* Card 4: Urgent / Approaching Deadline */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm hover:shadow-md transition">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Perlu Penanganan Mendesak</span>
            <div className="p-2 bg-amber-50 text-amber-600 rounded-xl">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <div className="mt-3 flex items-baseline justify-between">
            <div className="text-2xl font-extrabold text-amber-600">{stats.totalMendesak}</div>
            <span className="text-xs text-slate-500 font-medium">Batas Waktu &lt; 14 Hari</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Belum Ditindaklanjuti: <strong className="text-rose-600">{stats.totalBelum} Temuan</strong>
          </p>
        </div>

      </div>

      {/* Grid: Kolom Log Status Harian & Log Activity Email Terakhir */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Kolom Log Status Verifikasi Harian (MANDATORY REQUIREMENT) */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                Kolom Log Status Verifikasi Harian (Daily Audit Logs)
              </h3>
              <p className="text-xs text-slate-500">
                Laporan otomatis hasil eksekusi pengingat email setiap hari oleh Google Apps Script
              </p>
            </div>
            <button 
              onClick={() => onNavigateTab('gas_logs')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Lihat Detail Log</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {dailyLogs.slice(0, 4).map((log) => (
              <div key={log.id} className="p-4 hover:bg-slate-50/80 transition flex items-start justify-between">
                <div>
                  <div className="flex items-center space-x-2">
                    <span className="font-semibold text-xs text-slate-900">{log.tanggal}</span>
                    <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full ${
                      log.statusLog === 'Lengkap' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                    }`}>
                      {log.statusLog}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600 mt-1">{log.catatanHarian}</p>
                  <span className="text-[10px] text-slate-400 mt-1 block">Verifikator: {log.verifikator}</span>
                </div>
                <div className="text-right shrink-0">
                  <div className="text-xs font-bold text-emerald-600">{log.jumlahEmailTerkirim} Sukses</div>
                  {log.jumlahEmailGagal > 0 && (
                    <div className="text-xs font-bold text-rose-600">{log.jumlahEmailGagal} Gagal</div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Live Email Dispatch Activity Logs */}
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                <MailCheck className="w-4 h-4 text-blue-600" />
                Aktivitas Pengiriman Notifikasi Notifikasi Email Terakhir
              </h3>
              <p className="text-xs text-slate-500">
                Log real-time email temuan yang terkirim ke OPD melalui Gmail SMTP
              </p>
            </div>
            <button 
              onClick={() => onNavigateTab('findings')}
              className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1"
            >
              <span>Kelola Temuan</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="divide-y divide-slate-100 max-h-[320px] overflow-y-auto">
            {recentEmailLogs.slice(0, 5).map((log) => (
              <div key={log.id} className="p-4 hover:bg-slate-50 transition">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-2">
                    <span className={`w-2 h-2 rounded-full ${log.status === 'Terkirim' ? 'bg-emerald-500' : 'bg-rose-500'}`}></span>
                    <span className="font-semibold text-xs text-slate-800 truncate max-w-[220px]">{log.penerimaEmail}</span>
                  </div>
                  <span className="text-[10px] text-slate-400 font-mono">{log.tglKirim}</span>
                </div>
                <p className="text-xs text-slate-600 mt-1 line-clamp-1 font-medium">{log.subjek}</p>
                <div className="mt-1 flex items-center justify-between text-[10px] text-slate-400">
                  <span>Trigger: {log.sumberTrigger}</span>
                  <span className={log.status === 'Terkirim' ? 'text-emerald-600 font-semibold' : 'text-rose-600 font-semibold'}>
                    {log.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};
