import React, { useState } from 'react';
import { 
  X, 
  Send, 
  BellRing, 
  AlertTriangle, 
  ShieldAlert, 
  CheckCircle2, 
  Radio, 
  UserCheck 
} from 'lucide-react';
import { UrgentNotification, OPD, AuditFinding, LogEmail } from '../types';

interface PushNotificationModalProps {
  isOpen: boolean;
  onClose: () => void;
  urgentNotifications: UrgentNotification[];
  opdList: OPD[];
  findings: AuditFinding[];
  failedEmailLogs: LogEmail[];
  onSendPushAlert: (notif: UrgentNotification) => void;
}

export const PushNotificationModal: React.FC<PushNotificationModalProps> = ({
  isOpen,
  onClose,
  urgentNotifications,
  opdList,
  findings,
  failedEmailLogs,
  onSendPushAlert
}) => {
  const [selectedOpdId, setSelectedOpdId] = useState(opdList[0]?.id || '');
  const [judul, setJudul] = useState('');
  const [pesan, setPesan] = useState('');
  const [tingkatUrgent, setTingkatUrgent] = useState<'Kritis' | 'Tinggi' | 'Sedang'>('Kritis');
  const [sentSuccessToast, setSentSuccessToast] = useState(false);

  if (!isOpen) return null;

  const handlePushSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetOpd = opdList.find(o => o.id === selectedOpdId) || opdList[0];
    const relatedFinding = findings.find(f => f.opdId === targetOpd.id) || findings[0];

    const newNotif: UrgentNotification = {
      id: `URG-${Date.now()}`,
      findingId: relatedFinding.id,
      noLhp: relatedFinding.noLhp,
      opdNama: targetOpd.nama,
      judul,
      pesan,
      tingkatUrget: tingkatUrgent,
      tglDibuat: new Date().toLocaleString('id-ID'),
      isRead: false
    };

    onSendPushAlert(newNotif);
    setJudul('');
    setPesan('');
    setSentSuccessToast(true);
    setTimeout(() => setSentSuccessToast(false), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--surface)] w-full max-w-3xl rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden my-8">
        
        {/* Header Modal */}
        <div className="px-6 py-4 bg-[var(--bg-secondary)] text-[var(--text-primary)] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Radio className="w-5 h-5 text-rose-400 animate-pulse" />
            <h3 className="font-bold text-base">Pusat Notifikasi Push Mendesak & Troubleshooting Kendala Teknis</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 max-h-[75vh] overflow-y-auto">
          
          {/* Toast Banner */}
          {sentSuccessToast && (
            <div className="p-3 bg-emerald-500 text-white font-bold rounded-xl text-xs flex items-center justify-between shadow">
              <span>Push Notification Mendesak Berhasil Terkirim Ke Portal OPD Target!</span>
            </div>
          )}

          {/* Section 1: Failure Alerts Trouble Troubleshooting */}
          {failedEmailLogs.length > 0 && (
            <div className="bg-rose-50 border border-rose-200 rounded-2xl p-4 space-y-3">
              <div className="flex items-center space-x-2 text-rose-800 font-bold text-xs uppercase tracking-wider">
                <ShieldAlert className="w-4 h-4 text-rose-600" />
                <span>Deteksi kendala teknis email pengingat ({failedEmailLogs.length} kasus)</span>
              </div>
              <div className="space-y-2 text-xs">
                {failedEmailLogs.map((log) => (
                  <div key={log.id} className="p-3 bg-white rounded-xl border border-rose-200 space-y-1">
                    <div className="flex justify-between font-bold text-slate-900">
                      <span>Penerima: {log.penerimaEmail}</span>
                      <span className="text-rose-600 font-mono text-[10px]">{log.tglKirim}</span>
                    </div>
                    <p className="text-slate-600 font-mono text-[11px]">{log.pesanLog}</p>
                    <p className="text-slate-500 italic">Rekomendasi: Kirimkan Push Notification langsung ke portal OPD atau perbarui alamat email di menu Akun OPD.</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Section 2: Form Kirim Push Notification */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <BellRing className="w-4 h-4 text-rose-600" />
              <span>Kirim Push Notification Pembaruan Status Mendesak</span>
            </h4>

            <form onSubmit={handlePushSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Target Perangkat Daerah (OPD)</label>
                <select
                  value={selectedOpdId}
                  onChange={(e) => setSelectedOpdId(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-medium"
                >
                  {opdList.map((opd) => (
                    <option key={opd.id} value={opd.id}>
                      {opd.kode} - {opd.nama} ({opd.email})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Tingkat Urgensi</label>
                  <select
                    value={tingkatUrgent}
                    onChange={(e) => setTingkatUrgent(e.target.value as any)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-bold text-rose-600"
                  >
                    <option value="Kritis">Kritis (Atensi Segera / BPK)</option>
                    <option value="Tinggi">Tinggi (Batas Waktu Sisa &lt; 7 Hari)</option>
                    <option value="Sedang">Sedang (Revisi Dokumen Auditor)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Judul Peringatan</label>
                  <input
                    type="text"
                    required
                    placeholder="Contoh: PERINGATAN MENDESAK: Batas Akhir Penyetoran..."
                    value={judul}
                    onChange={(e) => setJudul(e.target.value)}
                    className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Pesan Lengkap Notifikasi</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Instruksi spesifik yang harus ditindaklanjuti oleh OPD terkait..."
                  value={pesan}
                  onChange={(e) => setPesan(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-1.5"
                >
                  <Send className="w-4 h-4" />
                  <span>Kirim Push Notification Sekarang</span>
                </button>
              </div>
            </form>
          </div>

          {/* Section 3: Riwayat Notifikasi Mendesak Terkirim */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3">
              Daftar Riwayat Notifikasi Push Mendesak ({urgentNotifications.length})
            </h4>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {urgentNotifications.map((notif) => (
                <div key={notif.id} className="p-3 bg-white border border-slate-200 rounded-xl text-xs space-y-1">
                  <div className="flex justify-between items-center font-bold">
                    <span className="text-slate-900">{notif.opdNama}</span>
                    <span className="text-[10px] text-slate-400 font-mono">{notif.tglDibuat}</span>
                  </div>
                  <h5 className="font-semibold text-rose-700">{notif.judul}</h5>
                  <p className="text-slate-600">{notif.pesan}</p>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
