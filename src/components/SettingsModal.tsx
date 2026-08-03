import React, { useState } from 'react';
import { X, Settings, Clock, CalendarClock, Save } from 'lucide-react';
import { SmtpConfig } from '../types';

const CRON_OPTIONS: SmtpConfig['cronInterval'][] = [
  'Setiap Hari (08.00)',
  'Setiap Hari (12.00)',
  'Setiap 12 Jam',
  'Setiap Jam'
];

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  config: SmtpConfig;
  onSave: (config: SmtpConfig) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  config,
  onSave
}) => {
  const [jangkaHari, setJangkaHari] = useState(String(config.defaultJangkaWaktuHari));
  const [cronInterval, setCronInterval] = useState<SmtpConfig['cronInterval']>(config.cronInterval);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const days = Math.max(1, Math.floor(Number(jangkaHari) || 60));
    onSave({ ...config, defaultJangkaWaktuHari: days, cronInterval });
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--surface)] w-full max-w-md rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden my-8">
        <div className="px-6 py-4 bg-[var(--bg-secondary)] text-[var(--text-primary)] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Settings className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-base">Pengaturan Jangka Waktu</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-2 flex items-center gap-2">
              <CalendarClock className="w-4 h-4 text-amber-500" />
              Jangka Waktu Tindak Lanjut (hari)
            </label>
            <input
              type="number"
              min={1}
              value={jangkaHari}
              onChange={(e) => setJangkaHari(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
            <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
              Nilai default batas waktu temuan baru = tanggal temuan + jangka waktu ini. Tetap bisa diubah per temuan.
            </p>
          </div>

          <div>
            <label className="block text-xs font-bold text-[var(--text-secondary)] mb-2 flex items-center gap-2">
              <Clock className="w-4 h-4 text-blue-500" />
              Interval Pengingat Otomatis
            </label>
            <select
              value={cronInterval}
              onChange={(e) => setCronInterval(e.target.value as SmtpConfig['cronInterval'])}
              className="w-full px-4 py-2.5 rounded-xl bg-[var(--bg-primary)] border border-[var(--border)] text-sm text-[var(--text-primary)] focus:outline-none focus:ring-2 focus:ring-sky-500"
            >
              {CRON_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
            <p className="text-[11px] text-[var(--text-muted)] mt-1.5">
              Jadwal eksekusi pengingat email otomatis oleh Google Apps Script.
            </p>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-[var(--bg-tertiary)] text-[var(--text-secondary)] hover:opacity-80 transition"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2.5 rounded-xl text-xs font-bold bg-sky-600 text-white hover:bg-sky-700 transition flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Simpan Pengaturan
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
