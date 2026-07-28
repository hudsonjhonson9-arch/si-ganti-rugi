import React, { useState } from 'react';
import { 
  Search, 
  Filter, 
  Send, 
  FileText, 
  Upload, 
  CheckCircle, 
  XCircle, 
  Clock, 
  AlertCircle, 
  CheckCircle2,
  DollarSign,
  ChevronRight,
  Eye,
  Plus,
  ArrowUpDown
} from 'lucide-react';
import { AuditFinding, StatusTindakLanjut, OPD } from '../types';

interface FindingsTableProps {
  findings: AuditFinding[];
  opdList: OPD[];
  userRole: string;
  currentOpdId: string;
  onSendManualEmail: (findingId: string) => void;
  onOpenProofModal: (finding: AuditFinding) => void;
  onOpenAddModal: () => void;
  onVerifyProof: (findingId: string, proofId: string, isApproved: boolean, notes: string) => void;
  isSendingEmail: string | null;
}

export const FindingsTable: React.FC<FindingsTableProps> = ({
  findings,
  opdList,
  userRole,
  currentOpdId,
  onSendManualEmail,
  onOpenProofModal,
  onOpenAddModal,
  onVerifyProof,
  isSendingEmail
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedOpdFilter, setSelectedOpdFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // If user is OPD, restrict list to that OPD's findings
  const baseFindings = userRole === 'opd' 
    ? findings.filter(f => f.opdId === currentOpdId) 
    : findings;

  const filteredFindings = baseFindings.filter((f) => {
    const matchesSearch = 
      f.noLhp.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.opdNama.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.judulTemuan.toLowerCase().includes(searchTerm.toLowerCase()) ||
      f.rekomendasi.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesOpd = selectedOpdFilter === 'all' || f.opdId === selectedOpdFilter;
    const matchesStatus = statusFilter === 'all' || f.statusTindakLanjut === statusFilter;
    const matchesCategory = categoryFilter === 'all' || f.jenisTemuan === categoryFilter || f.kategori === categoryFilter;

    return matchesSearch && matchesOpd && matchesStatus && matchesCategory;
  });

  const getStatusBadge = (status: StatusTindakLanjut) => {
    switch (status) {
      case 'Sesuai':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
            Sesuai (Lunas)
          </span>
        );
      case 'Proses TL':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-600" />
            Proses Verifikasi
          </span>
        );
      case 'Ditolak':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-100 text-rose-800 border border-rose-300">
            <XCircle className="w-3.5 h-3.5 text-rose-600" />
            Bukti Ditolak
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-300">
            <AlertCircle className="w-3.5 h-3.5 text-slate-500" />
            Belum TL
          </span>
        );
    }
  };

  const formatRp = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  return (
    <div className="space-y-6">
      
      {/* Search & Filter Header Bar */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              {userRole === 'opd' ? 'Daftar Detail Temuan & Tindak Lanjut OPD' : 'Pelacakan Real-Time Progress Tindak Lanjut'}
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {userRole === 'opd' 
                ? 'Unggah dokumen bukti penyetoran / tindak lanjut untuk verifikasi tim auditor Inspektorat.'
                : 'Pantau status pemulihan kerugian daerah dan kelola notifikasi pengingat email.'
              }
            </p>
          </div>

          <div className="flex items-center space-x-3">
            {userRole === 'admin' && (
              <button
                onClick={onOpenAddModal}
                className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-md transition flex items-center space-x-1.5"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Temuan Manual</span>
              </button>
            )}
          </div>
        </div>

        {/* Filters Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-slate-100">
          
          {/* Search Bar */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Cari No LHP, Judul, atau Rekomendasi..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none"
            />
          </div>

          {/* OPD Filter (Admin & Pimpinan) */}
          {userRole !== 'opd' && (
            <div className="relative">
              <select
                value={selectedOpdFilter}
                onChange={(e) => setSelectedOpdFilter(e.target.value)}
                className="w-full py-2 pl-3 pr-8 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none appearance-none cursor-pointer"
              >
                <option value="all">🏢 Semua Perangkat Daerah (OPD)</option>
                {opdList.map((opd) => (
                  <option key={opd.id} value={opd.id}>
                    {opd.kode} — {opd.nama}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
              </div>
            </div>
          )}

          {/* Status Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full py-2 pl-3 pr-8 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none appearance-none cursor-pointer"
            >
              <option value="all">📌 Semua Status Tindak Lanjut</option>
              <option value="Belum TL">⏳ Belum Ditindaklanjuti</option>
              <option value="Proses TL">🔄 Proses Verifikasi</option>
              <option value="Sesuai">✅ Sesuai (Lunas / Selesai)</option>
              <option value="Ditolak">❌ Bukti Ditolak Auditor</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>

          {/* Jenis Temuan Filter */}
          <div className="relative">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-2 pl-3 pr-8 bg-slate-50 hover:bg-slate-100/80 focus:bg-white border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none appearance-none cursor-pointer"
            >
              <option value="all">📂 Semua Jenis Temuan</option>
              <option value="Temuan Keuangan">💰 Temuan Keuangan (Setoran Kasda)</option>
              <option value="Temuan Administratif">📋 Temuan Administratif (Dokumen/SOP)</option>
            </select>
            <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
            </div>
          </div>

        </div>
      </div>

      {/* Main Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-700">
            <thead className="bg-[var(--surface)] text-[var(--text-primary)] font-semibold uppercase text-[11px] tracking-wider">
              <tr>
                <th className="py-3.5 px-4">No LHP / Jenis Temuan</th>
                <th className="py-3.5 px-4">OPD / Penanggung Jawab</th>
                <th className="py-3.5 px-4">Judul & Rekomendasi</th>
                <th className="py-3.5 px-4 text-right">Rekomendasi vs Disetor (Rp)</th>
                <th className="py-3.5 px-4 text-center">Batas Waktu</th>
                <th className="py-3.5 px-4 text-center">Status TL</th>
                <th className="py-3.5 px-4 text-center">Aksi / Tindak Lanjut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredFindings.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-12 text-center text-slate-400">
                    Tidak ditemukan data temuan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredFindings.map((finding) => {
                  const sisaRupiah = Math.max(0, finding.nilaiRekomendasiRupiah - finding.nilaiDisetorRupiah);
                  const progressPct = finding.nilaiRekomendasiRupiah > 0
                    ? Math.min(100, (finding.nilaiDisetorRupiah / finding.nilaiRekomendasiRupiah) * 100)
                    : (finding.statusTindakLanjut === 'Sesuai' ? 100 : 0);
                  const jenisDisplay = finding.jenisTemuan || finding.kategori || 'Temuan Keuangan';

                  return (
                    <tr key={finding.id} className="hover:bg-slate-50/80 transition">
                      
                      {/* Column 1: No LHP & Jenis Temuan */}
                      <td className="py-4 px-4 font-mono font-medium align-top">
                        <span className="text-slate-900 font-bold block">{finding.noLhp}</span>
                        <span className="text-[10px] text-slate-400 block mt-0.5">{finding.tahun}</span>
                        <span className={`inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          jenisDisplay === 'Temuan Keuangan' 
                            ? 'bg-amber-100 text-amber-900 border border-amber-300/80' 
                            : 'bg-indigo-100 text-indigo-900 border border-indigo-300/80'
                        }`}>
                          {jenisDisplay === 'Temuan Keuangan' ? '💰 Temuan Keuangan' : '📋 Temuan Administratif'}
                        </span>
                      </td>

                      {/* Column 2: OPD */}
                      <td className="py-4 px-4 align-top max-w-[180px]">
                        <span className="font-bold text-slate-900 block">{finding.opdNama}</span>
                        <span className="text-[10px] text-slate-500 block truncate">{finding.opdEmail}</span>
                      </td>

                      {/* Column 3: Judul & Rekomendasi */}
                      <td className="py-4 px-4 align-top max-w-[280px]">
                        <h4 className="font-bold text-slate-900 text-xs">{finding.judulTemuan}</h4>
                        <p className="text-[11px] text-slate-600 mt-1 line-clamp-2">{finding.rekomendasi}</p>
                        {finding.buktiList.length > 0 && (
                          <div className="mt-2 text-[10px] text-blue-600 font-semibold flex items-center gap-1">
                            <FileText className="w-3 h-3" />
                            <span>{finding.buktiList.length} Dokumen Bukti Disertakan</span>
                          </div>
                        )}
                      </td>

                      {/* Column 4: Nominal Rp */}
                      <td className="py-4 px-4 text-right align-top">
                        {finding.nilaiRekomendasiRupiah > 0 ? (
                          <div>
                            <div className="text-slate-900 font-bold">{formatRp(finding.nilaiRekomendasiRupiah)}</div>
                            <div className="text-emerald-600 font-semibold text-[11px] mt-0.5">
                              Disetor: {formatRp(finding.nilaiDisetorRupiah)}
                            </div>
                            {sisaRupiah > 0 && (
                              <div className="text-rose-600 text-[10px] font-bold mt-0.5">
                                Sisa: {formatRp(sisaRupiah)}
                              </div>
                            )}
                            <div className="w-full bg-slate-100 h-1.5 rounded-full mt-1.5 overflow-hidden">
                              <div 
                                className="bg-emerald-500 h-full rounded-full" 
                                style={{ width: `${progressPct}%` }}
                              ></div>
                            </div>
                          </div>
                        ) : (
                          <span className="text-slate-400 italic font-mono">Non-Finansial</span>
                        )}
                      </td>

                      {/* Column 5: Batas Waktu */}
                      <td className="py-4 px-4 text-center align-top font-mono text-xs">
                        <span className="font-semibold block text-slate-800">{finding.tglBatasWaktu}</span>
                        {finding.isMendesak && (
                          <span className="inline-block mt-1 text-[10px] bg-rose-100 text-rose-700 font-bold px-1.5 py-0.5 rounded border border-rose-200 animate-pulse">
                            Mendesak
                          </span>
                        )}
                      </td>

                      {/* Column 6: Status TL */}
                      <td className="py-4 px-4 text-center align-top">
                        {getStatusBadge(finding.statusTindakLanjut)}
                        <span className="block text-[10px] text-slate-400 mt-1 font-mono">
                          Email: {finding.statusPengirimanEmail}
                        </span>
                      </td>

                      {/* Column 7: Actions */}
                      <td className="py-4 px-4 text-center align-top space-y-2">
                        {/* OPD Upload Proof Button */}
                        <button
                          onClick={() => onOpenProofModal(finding)}
                          className="w-full px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-semibold rounded-lg border border-indigo-200 text-[11px] transition flex items-center justify-center gap-1"
                        >
                          <Upload className="w-3.5 h-3.5" />
                          <span>{userRole === 'opd' ? 'Upload Bukti TL' : 'Kelola Bukti'}</span>
                        </button>

                        {/* Admin Manual Trigger Email Button */}
                        {userRole === 'admin' && (
                          <button
                            onClick={() => onSendManualEmail(finding.id)}
                            disabled={isSendingEmail === finding.id}
                            className="w-full px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg text-[11px] transition flex items-center justify-center gap-1 disabled:opacity-50"
                          >
                            <Send className={`w-3.5 h-3.5 ${isSendingEmail === finding.id ? 'animate-spin' : ''}`} />
                            <span>Kirim Pengingat</span>
                          </button>
                        )}
                      </td>

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
