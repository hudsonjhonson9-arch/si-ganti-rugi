import React, { useEffect, useState } from 'react';
import { Mail, Send, Save, Loader2, ClipboardList } from 'lucide-react';
import { EmailTemplate } from '../types';
import { fetchEmailTemplate, updateEmailTemplate, sendTestEmail } from '../utils/gasApi';

const PLACEHOLDERS = ['@OPD_NAMA', '@DAFTAR_TEMUAN'];

const DEFAULT_TEMPLATE: EmailTemplate = {
  subjek: '[SiGantiRugi] Pengingat Tindak Lanjut Temuan: @OPD_NAMA',
  body: 'Yth. Pimpinan @OPD_NAMA,\n\nMelalui sistem SiGantiRugi, kami mengingatkan kewajiban tindak lanjut temuan LHP sebagai berikut:\n\n@DAFTAR_TEMUAN\n\nMohon segera menindaklanjuti seluruh temuan di atas.\n\nInspektorat Daerah'
};

interface EmailTemplateSettingsProps {
  onToast: (msg: string) => void;
}

export const EmailTemplateSettings: React.FC<EmailTemplateSettingsProps> = ({ onToast }) => {
  const [template, setTemplate] = useState<EmailTemplate>(DEFAULT_TEMPLATE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testEmail, setTestEmail] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    fetchEmailTemplate().then(tpl => {
      if (tpl) setTemplate(tpl);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const insertPlaceholder = (p: string) => {
    setTemplate({ ...template, body: template.body + p });
  };

  const handleSave = async () => {
    setSaving(true);
    const ok = await updateEmailTemplate(template);
    setSaving(false);
    onToast(ok ? 'Template email berhasil disimpan!' : 'Gagal menyimpan (periksa koneksi GAS).');
  };

  const handleTestSend = async () => {
    if (!testEmail.trim()) return onToast('Masukkan alamat email tujuan uji.');
    setSending(true);
    const ok = await sendTestEmail(testEmail.trim());
    setSending(false);
    onToast(ok ? `Email uji terkirim ke ${testEmail.trim()}. Cek log pengiriman.` : 'Gagal mengirim email uji.');
  };

  return (
    <div className="space-y-6">

      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Pengaturan Template Email Notifikasi</h2>
          <p className="text-xs text-slate-500">
            Tulis isi email dalam teks biasa (tanpa kode). {'@OPD_NAMA'} terisi nama OPD, {'@DAFTAR_TEMUAN'} terisi tabel seluruh temuan OPD tersebut secara otomatis.
          </p>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center text-slate-400 text-sm font-semibold flex items-center justify-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin" /> Memuat template dari spreadsheet...
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Subjek Email</label>
                <input
                  type="text"
                  value={template.subjek}
                  onChange={(e) => setTemplate({ ...template, subjek: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Isi Email (Teks Biasa)</label>
                <textarea
                  value={template.body}
                  onChange={(e) => setTemplate({ ...template, body: e.target.value })}
                  rows={16}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono leading-relaxed"
                />
                <p className="text-[10px] text-slate-400 mt-1">
                  Setiap baris kosong dipisah otomatis. Tempatkan {'@DAFTAR_TEMUAN'} pada baris tersendiri agar tabel temuan tampil.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center gap-1.5 disabled:opacity-50"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                  <span>Simpan Template</span>
                </button>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-3">
                <ClipboardList className="w-4 h-4 text-blue-600" /> Sisipkan Otomatis
              </h3>
              <div className="flex flex-wrap gap-1.5">
                {PLACEHOLDERS.map(p => (
                  <button
                    key={p}
                    onClick={() => insertPlaceholder(p)}
                    className="px-2 py-1 bg-indigo-50 text-indigo-700 border border-indigo-200 rounded-lg text-[10px] font-mono font-bold hover:bg-indigo-100 transition"
                    title="Klik untuk menyisipkan ke akhir isi email"
                  >
                    {p}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-2 leading-relaxed">
                {'@OPD_NAMA'} → nama OPD penerima. {'@DAFTAR_TEMUAN'} → tabel otomatis berisi seluruh temuan OPD.
              </p>
            </div>

            <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
              <h3 className="text-xs font-bold text-slate-900 flex items-center gap-1.5 mb-3">
                <Send className="w-4 h-4 text-emerald-600" /> Kirim Email Uji
              </h3>
              <p className="text-[11px] text-slate-500 mb-3">
                Kirim contoh email sesuai template ke alamat tertentu untuk verifikasi tampilan.
              </p>
              <input
                type="email"
                placeholder="email@contoh.com"
                value={testEmail}
                onChange={(e) => setTestEmail(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono mb-3"
              />
              <button
                onClick={handleTestSend}
                disabled={sending}
                className="w-full px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {sending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Mail className="w-3.5 h-3.5" />}
                <span>{sending ? 'Mengirim...' : 'Kirim Email Uji'}</span>
              </button>
            </div>
          </div>

        </div>
      )}

    </div>
  );
};
