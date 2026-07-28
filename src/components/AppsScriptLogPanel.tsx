import React, { useState } from 'react';
import { 
  Code2, 
  Copy, 
  Check, 
  RefreshCw, 
  FileSpreadsheet, 
  Server, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle,
  Download,
  Terminal,
  ShieldCheck,
  Send
} from 'lucide-react';
import { LogVerifikasiHarian, LogEmail, SmtpConfig } from '../types';
import { APPS_SCRIPT_CODE_TEMPLATE } from '../mockData';
import { exportDailyLogsToExcel } from '../utils/exportUtils';

interface AppsScriptLogPanelProps {
  dailyLogs: LogVerifikasiHarian[];
  recentEmailLogs: LogEmail[];
  smtpConfig: SmtpConfig;
  onUpdateSmtpConfig: (updated: Partial<SmtpConfig>) => void;
  onTriggerEmailCron: () => void;
  isTriggering: boolean;
}

export const AppsScriptLogPanel: React.FC<AppsScriptLogPanelProps> = ({
  dailyLogs,
  recentEmailLogs,
  smtpConfig,
  onUpdateSmtpConfig,
  onTriggerEmailCron,
  isTriggering
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'daily_logs' | 'email_logs' | 'script_code' | 'smtp_settings'>('daily_logs');
  const [copiedCode, setCopiedCode] = useState(false);

  const handleCopyScript = () => {
    navigator.clipboard.writeText(APPS_SCRIPT_CODE_TEMPLATE);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 3000);
  };

  return (
    <div className="space-y-6">
      
      {/* Sub navigation bar */}
      <div className="bg-white p-2 rounded-2xl border border-slate-200 shadow-sm flex flex-wrap gap-2 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('daily_logs')}
          className={`px-4 py-2 rounded-xl transition flex items-center space-x-2 ${
            activeSubTab === 'daily_logs' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow' : 'text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>Kolom Log Status Verifikasi Harian</span>
        </button>

        <button
          onClick={() => setActiveSubTab('email_logs')}
          className={`px-4 py-2 rounded-xl transition flex items-center space-x-2 ${
            activeSubTab === 'email_logs' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow' : 'text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <Send className="w-4 h-4 text-sky-400" />
          <span>Log Pengiriman Email & Kendala Teknis</span>
        </button>

        <button
          onClick={() => setActiveSubTab('script_code')}
          className={`px-4 py-2 rounded-xl transition flex items-center space-x-2 ${
            activeSubTab === 'script_code' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow' : 'text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <Code2 className="w-4 h-4 text-amber-400" />
          <span>Kode Google Apps Script (.gs)</span>
        </button>

        <button
          onClick={() => setActiveSubTab('smtp_settings')}
          className={`px-4 py-2 rounded-xl transition flex items-center space-x-2 ${
            activeSubTab === 'smtp_settings' ? 'bg-[var(--surface)] text-[var(--text-primary)] shadow' : 'text-[var(--text-muted)] hover:bg-[var(--bg-tertiary)]'
          }`}
        >
          <Server className="w-4 h-4 text-indigo-400" />
          <span>Pengaturan SMTP & Google Sheets</span>
        </button>
      </div>

      {/* Subtab 1: Kolom Log Status Verifikasi Harian */}
      {activeSubTab === 'daily_logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-base font-bold text-slate-900">Kolom Log Status Verifikasi Data Harian</h3>
              <p className="text-xs text-slate-500">
                Laporan pemeriksaan sistem otomatis setiap hari untuk memverifikasi seluruh notifikasi pengingat email.
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => exportDailyLogsToExcel(dailyLogs)}
                className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5"
              >
                <FileSpreadsheet className="w-4 h-4" />
                <span>Unduh Log Excel</span>
              </button>
              <button
                onClick={onTriggerEmailCron}
                disabled={isTriggering}
                className="px-3.5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-semibold shadow transition flex items-center gap-1.5 disabled:opacity-50"
              >
                <RefreshCw className={`w-4 h-4 ${isTriggering ? 'animate-spin' : ''}`} />
                <span>Trigger Manual</span>
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[var(--surface)] text-[var(--text-primary)] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Tanggal Verifikasi</th>
                  <th className="py-3 px-4">Verifikator / Triggers</th>
                  <th className="py-3 px-4 text-center">Status Log Harian</th>
                  <th className="py-3 px-4 text-center">Terkirim</th>
                  <th className="py-3 px-4 text-center">Gagal (Kendala)</th>
                  <th className="py-3 px-4">Catatan Hasil Verifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {dailyLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-mono font-bold text-slate-900">{log.tanggal}</td>
                    <td className="py-3.5 px-4 font-medium">{log.verifikator}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                        log.statusLog === 'Lengkap' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                        'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {log.statusLog}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-center font-bold text-emerald-600">{log.jumlahEmailTerkirim}</td>
                    <td className="py-3.5 px-4 text-center font-bold text-rose-600">{log.jumlahEmailGagal}</td>
                    <td className="py-3.5 px-4 text-slate-600 font-medium max-w-xs">{log.catatanHarian}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 2: Log Email & Kendala Teknis */}
      {activeSubTab === 'email_logs' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Riwayat Pengiriman Email & Deteksi Kendala Teknis</h3>
            <p className="text-xs text-slate-500">
              Audit log real-time protokol Gmail SMTP termasuk notifikasi kegagalan otomatis.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-700">
              <thead className="bg-[var(--surface)] text-[var(--text-primary)] font-semibold uppercase text-[10px]">
                <tr>
                  <th className="py-3 px-4">Waktu Kirim</th>
                  <th className="py-3 px-4">Email Penerima (OPD)</th>
                  <th className="py-3 px-4">Subjek Pesan</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4">Pesan Log / Kendala Teknis</th>
                  <th className="py-3 px-4">Metode Trigger</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEmailLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-50 transition">
                    <td className="py-3.5 px-4 font-mono text-[11px] text-slate-800">{log.tglKirim}</td>
                    <td className="py-3.5 px-4 font-bold text-slate-900">{log.penerimaEmail}</td>
                    <td className="py-3.5 px-4 font-medium max-w-xs truncate">{log.subjek}</td>
                    <td className="py-3.5 px-4 text-center">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                        log.status === 'Terkirim' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                      }`}>
                        {log.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-mono text-[11px] max-w-xs">
                      {log.pesanLog}
                      {log.kendalaTeknis && (
                        <div className="text-rose-600 font-bold mt-0.5">Note: {log.kendalaTeknis}</div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-500 font-medium">{log.sumberTrigger}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Source Code Google Apps Script */}
      {activeSubTab === 'script_code' && (
        <div className="bg-slate-950 rounded-2xl border border-slate-800 p-6 space-y-6 text-slate-200">
          
          {/* Top Info Banner for Database Creation */}
          <div className="bg-gradient-to-r from-blue-900/60 via-indigo-900/60 to-slate-900 border border-blue-500/40 p-4 rounded-xl space-y-2">
            <div className="flex items-center space-x-2 text-sky-400 font-bold text-sm">
              <FileSpreadsheet className="w-5 h-5" />
              <span>Inisialisasi & Reset Struktur Spreadsheet Database</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Fungsi <code className="text-amber-300 font-mono bg-slate-900 px-1.5 py-0.5 rounded">setupSpreadsheetDatabase()</code> di dalam kode Apps Script di bawah ini akan secara otomatis mereset dan membuat ulang 4 Sheet utama:
              <strong className="text-emerald-400"> Data_Temuan</strong>, 
              <strong className="text-indigo-400"> Master_OPD</strong>, 
              <strong className="text-sky-400"> Log_Email</strong>, dan 
              <strong className="text-amber-400"> Log_Verifikasi_Harian</strong> lengkap dengan Data Validation (<code className="text-slate-200 font-mono">Jenis Temuan: Temuan Keuangan / Temuan Administratif</code>) pada URL Google Sheet Anda:
              <br />
              <a 
                href="https://docs.google.com/spreadsheets/d/164l3E3jhYQI-2Q-CukpSLO2_y1LlakVGmF65HcRuH8A/edit?gid=0#gid=0" 
                target="_blank" 
                rel="noreferrer"
                className="text-sky-300 underline font-mono text-[11px] hover:text-sky-200 break-all"
              >
                https://docs.google.com/spreadsheets/d/164l3E3jhYQI-2Q-CukpSLO2_y1LlakVGmF65HcRuH8A/edit?gid=0#gid=0
              </a>
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div className="flex items-center space-x-3">
              <Terminal className="w-6 h-6 text-amber-400" />
              <div>
                <h3 className="text-base font-bold text-white">Source Code Google Apps Script (.gs)</h3>
                <p className="text-xs text-slate-400">
                  Salin skrip ini ke Apps Script Google Sheets Anda (Ekstensi &gt; Apps Script) dan jalankan <code className="text-amber-300">setupSpreadsheetDatabase</code>.
                </p>
              </div>
            </div>

            <button
              onClick={handleCopyScript}
              className="px-4 py-2.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs transition flex items-center space-x-2 shadow-lg shrink-0 cursor-pointer"
            >
              {copiedCode ? <Check className="w-4 h-4 text-slate-950" /> : <Copy className="w-4 h-4" />}
              <span>{copiedCode ? 'Tersalin Ke Clipboard!' : 'Salin Kode Skrip GAS (.gs)'}</span>
            </button>
          </div>

          <div className="bg-slate-900/90 rounded-xl p-4 font-mono text-xs text-slate-300 overflow-x-auto max-h-96 border border-slate-800">
            <pre>{APPS_SCRIPT_CODE_TEMPLATE}</pre>
          </div>
        </div>
      )}

      {/* Subtab 4: Pengaturan SMTP */}
      {activeSubTab === 'smtp_settings' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h3 className="text-base font-bold text-slate-900">Pengaturan Protokol Gmail SMTP & Synchronized Google Sheet</h3>
            <p className="text-xs text-slate-500">
              Konfigurasi server SMTP, Google Sheets ID, dan penerima notifikasi otomatis kendala teknis.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Server SMTP Host</label>
                <input 
                  type="text" 
                  value={smtpConfig.smtpHost} 
                  onChange={(e) => onUpdateSmtpConfig({ smtpHost: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Port SMTP</label>
                <input 
                  type="number" 
                  value={smtpConfig.smtpPort} 
                  onChange={(e) => onUpdateSmtpConfig({ smtpPort: Number(e.target.value) })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Pengirim (Sender Account)</label>
                <input 
                  type="email" 
                  value={smtpConfig.smtpUser} 
                  onChange={(e) => onUpdateSmtpConfig({ smtpUser: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Pengirim (Sender Display Name)</label>
                <input 
                  type="text" 
                  value={smtpConfig.senderName} 
                  onChange={(e) => onUpdateSmtpConfig({ senderName: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">URL Google Sheet Terhubung</label>
                <input 
                  type="text" 
                  value={smtpConfig.googleSheetUrl} 
                  onChange={(e) => onUpdateSmtpConfig({ googleSheetUrl: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-blue-600 truncate"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Frekuensi Trigger Pengingat Otomatis (GAS Cron)</label>
                <div className="relative">
                  <select
                    defaultValue="daily_0800"
                    className="w-full p-2.5 pr-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="daily_0800">⏰ Setiap Hari Jam 08:00 WIB (Rekomendasi Inspektorat)</option>
                    <option value="daily_08_16">⏰ 2x Sehari (08:00 & 16:00 WIB)</option>
                    <option value="hourly">⚡ Setiap Jam (Uji Coba Real-Time)</option>
                    <option value="weekly_monday">📅 Setiap Hari Senin (08:00 WIB)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Deployment ID Google Apps Script</label>
                <input 
                  type="text" 
                  value={smtpConfig.appsScriptDeploymentId} 
                  onChange={(e) => onUpdateSmtpConfig({ appsScriptDeploymentId: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Email Admin Alert (Penerima Notif Kegagalan)</label>
                <input 
                  type="email" 
                  value={smtpConfig.failureAlertRecipient} 
                  onChange={(e) => onUpdateSmtpConfig({ failureAlertRecipient: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-rose-600"
                />
              </div>

              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs flex items-center gap-2 font-medium">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Koneksi Google Sheets & Gmail API dalam status aktif & tersinkronisasi.</span>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
