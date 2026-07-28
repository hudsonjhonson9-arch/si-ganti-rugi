import React, { useState } from 'react';
import {
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  Send
} from 'lucide-react';
import { LogVerifikasiHarian, LogEmail } from '../types';
import { exportDailyLogsToExcel } from '../utils/exportUtils';

interface AppsScriptLogPanelProps {
  dailyLogs: LogVerifikasiHarian[];
  recentEmailLogs: LogEmail[];
  onTriggerEmailCron: () => void;
  isTriggering: boolean;
}

export const AppsScriptLogPanel: React.FC<AppsScriptLogPanelProps> = ({
  dailyLogs,
  recentEmailLogs,
  onTriggerEmailCron,
  isTriggering
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'daily_logs' | 'email_logs'>('daily_logs');

  return (
    <div className="space-y-6">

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
      </div>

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

    </div>
  );
};
