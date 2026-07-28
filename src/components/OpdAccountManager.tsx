import React, { useState } from 'react';
import { 
  Building2, 
  Key, 
  Mail, 
  Phone, 
  UserCheck, 
  Plus, 
  Check, 
  Copy, 
  ExternalLink,
  ShieldAlert
} from 'lucide-react';
import { OPD } from '../types';

interface OpdAccountManagerProps {
  opdList: OPD[];
  onSelectOpdToSwitch: (opdId: string) => void;
  onAddOpdAccount: (opd: OPD) => void;
}

export const OpdAccountManager: React.FC<OpdAccountManagerProps> = ({
  opdList,
  onSelectOpdToSwitch,
  onAddOpdAccount
}) => {
  const [copiedAccount, setCopiedAccount] = useState<string | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);

  // New OPD State
  const [nama, setNama] = useState('');
  const [kode, setKode] = useState('');
  const [email, setEmail] = useState('');
  const [penanggungJawab, setPenanggungJawab] = useState('');
  const [nip, setNip] = useState('');

  const copyCredentials = (opd: OPD) => {
    const text = `AKUN SIGANTIRUGI - ${opd.nama}\nEmail: ${opd.email}\nKode OPD: ${opd.kode}\nPassword Default: ${opd.passwordDefault}\nPenanggung Jawab: ${opd.penanggungJawab}`;
    navigator.clipboard.writeText(text);
    setCopiedAccount(opd.id);
    setTimeout(() => setCopiedAccount(null), 3000);
  };

  const handleCreateOpd = (e: React.FormEvent) => {
    e.preventDefault();
    const newOpd: OPD = {
      id: `opd-${Date.now()}`,
      nama,
      kode: kode.toUpperCase(),
      email,
      telepon: '0812-0000-1111',
      penanggungJawab,
      nip,
      passwordDefault: `${kode.toLowerCase()}2026*`,
      totalTemuan: 0,
      totalSelesai: 0
    };

    onAddOpdAccount(newOpd);
    setShowAddModal(false);
    setNama('');
    setKode('');
    setEmail('');
    setPenanggungJawab('');
    setNip('');
  };

  return (
    <div className="space-y-6">
      
      {/* Header Bar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">Manajemen Akun OPD (Perangkat Daerah)</h2>
          <p className="text-xs text-slate-500">
            Daftar kredensial & akses portal SiGantiRugi untuk setiap pimpinan / PJ OPD pengampu temuan LHP.
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center space-x-1.5 shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Akun OPD Baru</span>
        </button>
      </div>

      {/* OPD Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {opdList.map((opd) => (
          <div key={opd.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between space-y-4">
            
            <div className="space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-2">
                  <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                    <Building2 className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-bold text-slate-900 text-sm block">{opd.nama}</span>
                    <span className="text-[10px] font-mono text-indigo-600 font-bold bg-indigo-50 px-2 py-0.5 rounded border border-indigo-200">
                      KODE: {opd.kode}
                    </span>
                  </div>
                </div>
              </div>

              <div className="text-xs space-y-1.5 text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center space-x-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono text-slate-800 font-medium truncate">{opd.email}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <UserCheck className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{opd.penanggungJawab}</span>
                </div>

                <div className="flex items-center space-x-2">
                  <Key className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="font-mono text-slate-500">Pass: <strong className="text-slate-800">{opd.passwordDefault}</strong></span>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
              <button
                onClick={() => copyCredentials(opd)}
                className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold rounded-lg text-xs transition flex items-center gap-1"
              >
                {copiedAccount === opd.id ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedAccount === opd.id ? 'Kredensial Tersalin' : 'Salin Kredensial'}</span>
              </button>

              <button
                onClick={() => onSelectOpdToSwitch(opd.id)}
                className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-lg text-xs transition flex items-center gap-1"
              >
                <span>Masuk Akun</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>

          </div>
        ))}
      </div>

      {/* Add OPD Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[var(--surface)] w-full max-w-md rounded-2xl shadow-2xl p-6 space-y-4 border border-[var(--border)]">
            <h3 className="font-bold text-[var(--text-primary)] text-base">Tambah Akun OPD Pengampu Baru</h3>
            <form onSubmit={handleCreateOpd} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Perangkat Daerah</label>
                <input 
                  type="text" 
                  required
                  placeholder="Contoh: Dinas Sosial"
                  value={nama} 
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Kode Singkatan</label>
                  <input 
                    type="text" 
                    required
                    placeholder="DINSOS"
                    value={kode} 
                    onChange={(e) => setKode(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">Email Resmi</label>
                  <input 
                    type="email" 
                    required
                    placeholder="dinsos@kab.go.id"
                    value={email} 
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama Penanggung Jawab (Kepala Dinas / Badan)</label>
                <input 
                  type="text" 
                  required
                  placeholder="Drs. H. M. Yasin, M.Si."
                  value={penanggungJawab} 
                  onChange={(e) => setPenanggungJawab(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">NIP Penanggung Jawab</label>
                <input 
                  type="text" 
                  required
                  placeholder="197001011995031001"
                  value={nip} 
                  onChange={(e) => setNip(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 text-xs border rounded-xl">Batal</button>
                <button type="submit" className="px-4 py-2 text-xs bg-blue-600 text-white font-bold rounded-xl shadow">Simpan Akun</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
