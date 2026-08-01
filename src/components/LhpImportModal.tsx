import React, { useState } from 'react';
import { X, Upload, FileText, CheckCircle2, Building2, ChevronDown, ChevronRight } from 'lucide-react';
import * as XLSX from 'xlsx';
import { AuditFinding, OPD } from '../types';
import { parseLhpWorkbook, LhpMeta, LhpFindingDraft } from '../utils/lhpParser';

interface LhpImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  opdList: OPD[];
  onAddMultipleFindings: (findings: AuditFinding[]) => void;
}

interface Row extends LhpFindingDraft {
  checked: boolean;
}

export const LhpImportModal: React.FC<LhpImportModalProps> = ({ isOpen, onClose, opdList, onAddMultipleFindings }) => {
  const [meta, setMeta] = useState<LhpMeta | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [fileName, setFileName] = useState('');
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  if (!isOpen) return null;

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (evt) => {
      const wb = XLSX.read(evt.target?.result, { type: 'binary' });
      const result = parseLhpWorkbook(wb, opdList);
      setMeta(result.meta);
      setRows(result.findings.map(f => ({ ...f, checked: true })));
      setExpandedIdx(null);
      setFileName(file.name);
    };
    reader.readAsBinaryString(file);
  };

  const updateRow = (idx: number, patch: Partial<Row>) => {
    setRows(prev => prev.map((r, i) => i === idx ? { ...r, ...patch } : r));
  };

  const handleImport = () => {
    const selected = rows.filter(r => r.checked);
    if (!meta || selected.length === 0) return;
    const findings: AuditFinding[] = selected.map((r, idx) => {
      const opd = opdList.find(o => o.id === r.opdId);
      const isKeuangan = r.nilaiRekomendasi > 0;
      return {
        id: `FIND-LHP-${Date.now()}-${idx}`,
        noLhp: r.noLhp,
        tahun: Number(meta.tahun) || new Date().getFullYear(),
        jenisTemuan: isKeuangan ? 'Temuan Keuangan' : 'Temuan Administratif',
        kategori: isKeuangan ? 'Temuan Keuangan' : 'Temuan Administratif',
        opdId: opd?.id ?? '',
        opdNama: opd?.nama ?? '',
        opdEmail: opd?.email ?? '',
        judulTemuan: r.judul,
        detailTemuan: r.detail,
        rekomendasi: r.rekomendasi,
        nilaiRekomendasiRupiah: r.nilaiRekomendasi,
        nilaiDisetorRupiah: 0,
        tglTemuan: meta.tanggalTerbit,
        tglBatasWaktu: meta.tglBatasWaktuDraft,
        statusTindakLanjut: 'Belum TL',
        statusPengirimanEmail: 'Pending',
        isMendesak: false,
        pegawaiList: r.pegawaiList ?? [],
        buktiList: [],
        logEmailList: []
      };
    });
    onAddMultipleFindings(findings);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--surface)] w-full max-w-4xl rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden my-8">
        <div className="px-6 py-4 bg-[var(--bg-secondary)] text-[var(--text-primary)] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <FileText className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-base">Import Temuan dari File LHP (Otomatis)</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-5">
          <label className="block border-2 border-dashed border-slate-300 rounded-2xl p-6 text-center hover:border-blue-500 hover:bg-blue-50/30 transition cursor-pointer">
            <Upload className="w-8 h-8 text-slate-400 mx-auto mb-2" />
            <span className="block text-xs font-bold text-slate-700">Pilih file Excel LHP (.xlsx)</span>
            <input type="file" accept=".xlsx,.xls" onChange={handleFile} className="hidden" />
            <p className="text-[11px] text-slate-400 mt-1">{fileName || 'Format dokumen LHP BPK (header berlapis, temuan per blok rekomendasi)'}</p>
          </label>

          {meta && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-blue-50/70 border border-blue-200 rounded-xl p-3.5 text-[11px]">
              <div><span className="font-bold text-blue-800 block">Kabupaten</span>{meta.kabupaten || '-'}</div>
              <div><span className="font-bold text-blue-800 block">Tahun</span>{meta.tahun || '-'}</div>
              <div><span className="font-bold text-blue-800 block">Nomor LHP</span>{meta.nomorLhp || '-'}</div>
              <div><span className="font-bold text-blue-800 block">Batas Waktu (T+60)</span>{meta.tglBatasWaktuDraft || '-'}</div>
            </div>
          )}

          {rows.length > 0 && (
            <>
              <div className="space-y-2">
                {rows.map((r, idx) => {
                  const expanded = expandedIdx === idx;
                  return (
                    <div key={idx} className={`border rounded-xl overflow-hidden ${r.checked ? 'border-blue-200 bg-white' : 'border-slate-200 bg-slate-50 opacity-60'}`}>
                      <div className="flex items-center gap-3 px-3 py-2">
                        <input type="checkbox" checked={r.checked} onChange={(e) => updateRow(idx, { checked: e.target.checked })} className="w-4 h-4 accent-blue-600 shrink-0" title={`Temuan #${idx + 1}`} />
                        <span className="text-xs font-bold text-slate-800 whitespace-nowrap">#{idx + 1}</span>
                        <div className="relative shrink-0">
                          <Building2 className="w-3.5 h-3.5 absolute left-2 top-2.5 text-slate-400 pointer-events-none" />
                          <select
                            value={r.opdId}
                            onChange={(e) => updateRow(idx, { opdId: e.target.value, opdNama: opdList.find(o => o.id === e.target.value)?.nama ?? '' })}
                            className="w-44 pl-7 pr-2 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold appearance-none cursor-pointer truncate"
                          >
                            <option value="">— Pilih OPD —</option>
                            {opdList.map(o => <option key={o.id} value={o.id}>{o.kode} — {o.nama}</option>)}
                          </select>
                        </div>
                        <span className="flex-1 text-xs text-slate-600 truncate" title={r.judul}>{r.judul || '—'}</span>
                        <span className={`text-xs font-mono whitespace-nowrap ${r.nilaiRekomendasi > 0 ? 'text-emerald-700' : 'text-slate-400'}`}>
                          {r.nilaiRekomendasi > 0 ? new Intl.NumberFormat('id-ID').format(r.nilaiRekomendasi) : 'Non-finansial'}
                        </span>
                        <button onClick={() => setExpandedIdx(expanded ? null : idx)} className="text-slate-400 hover:text-slate-600 shrink-0" title={expanded ? 'Tutup detail' : 'Edit detail'}>
                          {expanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
                        </button>
                      </div>

                      {expanded && (
                        <div className="px-3 pb-3 pt-3 border-t border-slate-100 space-y-3">
                          <input
                            type="text"
                            placeholder="Judul Temuan"
                            value={r.judul}
                            onChange={(e) => updateRow(idx, { judul: e.target.value })}
                            className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-semibold"
                          />

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">Nilai Rekomendasi (Rp)</label>
                              <input
                                type="number"
                                min={0}
                                value={r.nilaiRekomendasi || ''}
                                onChange={(e) => updateRow(idx, { nilaiRekomendasi: Number(e.target.value) })}
                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                              />
                            </div>
                            <div>
                              <label className="block text-[10px] font-bold text-slate-500 mb-1">No LHP</label>
                              <input
                                type="text"
                                value={r.noLhp}
                                onChange={(e) => updateRow(idx, { noLhp: e.target.value })}
                                className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono"
                              />
                            </div>
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">Rekomendasi</label>
                            <textarea
                              rows={2}
                              value={r.rekomendasi}
                              onChange={(e) => updateRow(idx, { rekomendasi: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            />
                          </div>

                          <div>
                            <label className="block text-[10px] font-bold text-slate-500 mb-1">Detail Temuan</label>
                            <textarea
                              rows={2}
                              value={r.detail}
                              onChange={(e) => updateRow(idx, { detail: e.target.value })}
                              className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg text-xs"
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700">Batal</button>
                <button
                  onClick={handleImport}
                  disabled={rows.filter(r => r.checked).length === 0}
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md disabled:opacity-50 flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Import {rows.filter(r => r.checked).length} Temuan
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
