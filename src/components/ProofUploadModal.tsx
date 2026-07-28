import React, { useState } from 'react';
import { 
  X, 
  Upload, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  Clock, 
  DollarSign, 
  ShieldCheck,
  AlertTriangle
} from 'lucide-react';
import { AuditFinding, BuktiTindakLanjut } from '../types';

interface ProofUploadModalProps {
  finding: AuditFinding | null;
  isOpen: boolean;
  onClose: () => void;
  userRole: string;
  onUploadProof: (findingId: string, proof: BuktiTindakLanjut) => void;
  onVerifyProof: (findingId: string, proofId: string, isApproved: boolean, notes: string) => void;
}

export const ProofUploadModal: React.FC<ProofUploadModalProps> = ({
  finding,
  isOpen,
  onClose,
  userRole,
  onUploadProof,
  onVerifyProof
}) => {
  const [docName, setDocName] = useState('');
  const [keterangan, setKeterangan] = useState('');
  const [nilaiSetor, setNilaiSetor] = useState<number>(0);
  const [selectedProofToVerify, setSelectedProofToVerify] = useState<string | null>(null);
  const [auditorNotes, setAuditorNotes] = useState('');

  if (!isOpen || !finding) return null;

  const handleUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newProof: BuktiTindakLanjut = {
      id: `BUKTI-${Date.now()}`,
      namaDokumen: docName || 'Dokumen_SSPD_TindakLanjut.pdf',
      tglUpload: new Date().toISOString().split('T')[0],
      keterangan,
      nilaiSetorRupiah: Number(nilaiSetor),
      statusVerifikasi: 'Menunggu Verifikasi',
      ukuranFile: '1.2 MB'
    };

    onUploadProof(finding.id, newProof);
    setDocName('');
    setKeterangan('');
    setNilaiSetor(0);
  };

  const handleVerify = (proofId: string, isApproved: boolean) => {
    onVerifyProof(finding.id, proofId, isApproved, auditorNotes);
    setSelectedProofToVerify(null);
    setAuditorNotes('');
  };

  const formatRp = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  return (
    <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--surface)] w-full max-w-3xl rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden my-8">
        
        {/* Header Modal */}
        <div className="px-6 py-4 bg-[var(--bg-secondary)] text-[var(--text-primary)] flex items-center justify-between">
          <div>
            <span className="text-xs text-sky-400 font-mono font-bold block">{finding.noLhp}</span>
            <h3 className="font-bold text-base text-white">{finding.judulTemuan}</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Info Box */}
        <div className="p-6 bg-slate-50 border-b border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div>
            <span className="text-slate-400 block font-medium">OPD Pengampu</span>
            <span className="font-bold text-slate-800">{finding.opdNama}</span>
          </div>

          <div>
            <span className="text-slate-400 block font-medium">Nilai Rekomendasi</span>
            <span className="font-bold text-slate-900">{formatRp(finding.nilaiRekomendasiRupiah)}</span>
          </div>

          <div>
            <span className="text-slate-400 block font-medium">Nilai Disetor (Verified)</span>
            <span className="font-bold text-emerald-600">{formatRp(finding.nilaiDisetorRupiah)}</span>
          </div>
        </div>

        <div className="p-6 space-y-6 max-h-[70vh] overflow-y-auto">
          
          {/* Section 1: Daftar Bukti Yang Sudah Diunggah */}
          <div>
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider mb-3 flex items-center justify-between">
              <span>Dokumen Bukti Tindak Lanjut ({finding.buktiList.length})</span>
              <span className="text-slate-400 font-normal">Status Verifikasi Tim Auditor</span>
            </h4>

            {finding.buktiList.length === 0 ? (
              <div className="p-6 bg-slate-50 border border-dashed border-slate-200 rounded-xl text-center text-slate-400 text-xs">
                Belum ada dokumen bukti yang diunggah untuk temuan LHP ini.
              </div>
            ) : (
              <div className="space-y-3">
                {finding.buktiList.map((proof) => (
                  <div key={proof.id} className="p-4 bg-white border border-slate-200 rounded-xl shadow-sm hover:border-blue-300 transition space-y-2">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                        <div>
                          <span className="font-bold text-xs text-slate-900 block">{proof.namaDokumen}</span>
                          <span className="text-[10px] text-slate-400">Diunggah pada: {proof.tglUpload} ({proof.ukuranFile || 'PDF'})</span>
                        </div>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        proof.statusVerifikasi === 'Disetujui' ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' :
                        proof.statusVerifikasi === 'Ditolak' ? 'bg-rose-100 text-rose-800 border border-rose-300' :
                        'bg-amber-100 text-amber-800 border border-amber-300'
                      }`}>
                        {proof.statusVerifikasi}
                      </span>
                    </div>

                    <p className="text-xs text-slate-600 bg-slate-50 p-2 rounded">{proof.keterangan}</p>

                    {proof.nilaiSetorRupiah && proof.nilaiSetorRupiah > 0 ? (
                      <div className="text-xs font-bold text-emerald-600">
                        Nominal Disetor: {formatRp(proof.nilaiSetorRupiah)}
                      </div>
                    ) : null}

                    {proof.catatanAuditor && (
                      <div className="text-xs bg-slate-100 p-2 rounded text-slate-700 italic border-l-2 border-slate-400">
                        <strong>Catatan Auditor:</strong> {proof.catatanAuditor}
                      </div>
                    )}

                    {/* Admin Auditor Verification Action Controls */}
                    {userRole === 'admin' && proof.statusVerifikasi === 'Menunggu Verifikasi' && (
                      <div className="pt-2 border-t border-slate-100 space-y-2">
                        <input
                          type="text"
                          placeholder="Tambahkan catatan auditor (opsional)..."
                          value={selectedProofToVerify === proof.id ? auditorNotes : ''}
                          onChange={(e) => {
                            setSelectedProofToVerify(proof.id);
                            setAuditorNotes(e.target.value);
                          }}
                          className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                        />
                        <div className="flex space-x-2">
                          <button
                            onClick={() => handleVerify(proof.id, true)}
                            className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Setujui (Disetujui)</span>
                          </button>
                          <button
                            onClick={() => handleVerify(proof.id, false)}
                            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-500 text-white rounded-lg text-xs font-bold transition flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Tolak Dokumen</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Section 2: Form Upload Baru oleh OPD / Admin */}
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 space-y-4">
            <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-2">
              <Upload className="w-4 h-4 text-indigo-600" />
              <span>Unggah Dokumen Bukti Penyelesaian Baru</span>
            </h4>

            <form onSubmit={handleUploadSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nama / Judul Dokumen Bukti</label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: SSPD_BankJatim_PUPR_Tahap1.pdf"
                  value={docName}
                  onChange={(e) => setDocName(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nominal Disetor ke Kas Daerah (Rp) — Jika Ada</label>
                <input
                  type="number"
                  placeholder="0"
                  value={nilaiSetor}
                  onChange={(e) => setNilaiSetor(Number(e.target.value))}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Uraian / Keterangan Tambahan</label>
                <textarea
                  rows={2}
                  placeholder="Penjelasan ringkas mengenai dokumen bukti..."
                  value={keterangan}
                  onChange={(e) => setKeterangan(e.target.value)}
                  className="w-full p-2.5 bg-white border border-slate-200 rounded-xl text-xs"
                />
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs shadow-md transition flex items-center gap-1.5"
                >
                  <Upload className="w-4 h-4" />
                  <span>Unggah Dokumen Bukti</span>
                </button>
              </div>
            </form>
          </div>

        </div>

      </div>
    </div>
  );
};
