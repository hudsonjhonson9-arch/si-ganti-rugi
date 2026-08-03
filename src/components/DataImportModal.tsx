import React, { useState, useEffect } from 'react';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  PlusCircle, 
  Plus,
  CheckCircle, 
  AlertCircle, 
  Download,
  Building2,
  Calendar,
  DollarSign,
  User
} from 'lucide-react';
import * as XLSX from 'xlsx';
import { AuditFinding, JenisTemuan, OPD, Pegawai } from '../types';

const hitungBatasWaktu = (tglTemuan: string, jangkaHari: number): string => {
  const d = new Date(tglTemuan + 'T00:00:00');
  d.setDate(d.getDate() + jangkaHari);
  return d.toISOString().split('T')[0];
};

interface DataImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  opdList: OPD[];
  defaultJangkaWaktuHari: number;
  onAddFinding: (finding: AuditFinding) => void;
  onAddMultipleFindings: (findings: AuditFinding[]) => void;
}

export const DataImportModal: React.FC<DataImportModalProps> = ({
  isOpen,
  onClose,
  opdList,
  defaultJangkaWaktuHari,
  onAddFinding,
  onAddMultipleFindings
}) => {
  const [activeMode, setActiveMode] = useState<'xlsx' | 'manual'>('xlsx');
  const [excelPreview, setExcelPreview] = useState<any[]>([]);
  const [importFileName, setImportFileName] = useState('');

  // Manual Form State
  const [noLhp, setNoLhp] = useState('LHP/' + Math.floor(10 + Math.random() * 90) + '/INSP/2026');
  const [tahun, setTahun] = useState(2026);
  const [selectedOpdId, setSelectedOpdId] = useState(opdList[0]?.id || '');
  const [jenisTemuan, setJenisTemuan] = useState<JenisTemuan>('Temuan Keuangan');
  const [judulTemuan, setJudulTemuan] = useState('');
  const [detailTemuan, setDetailTemuan] = useState('');
  const [rekomendasi, setRekomendasi] = useState('');
  const [nilaiRekomendasiRupiah, setNilaiRekomendasiRupiah] = useState<number>(0);
  const [tglBatasWaktu, setTglBatasWaktu] = useState(() => hitungBatasWaktu(new Date().toISOString().split('T')[0], defaultJangkaWaktuHari));
  const [pegawaiList, setPegawaiList] = useState<Pegawai[]>([{ nama: '', nip: '', jabatan: '' }]);

  // Auto-hit batas waktu default = tglTemuan + jangka waktu (tetap bisa diedit per temuan)
  useEffect(() => {
    if (isOpen) {
      setTglBatasWaktu(hitungBatasWaktu(new Date().toISOString().split('T')[0], defaultJangkaWaktuHari));
    }
  }, [isOpen, defaultJangkaWaktuHari]);

  if (!isOpen) return null;

  // File Upload Parser (.xlsx / .xls)
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      const data = evt.target?.result;
      const workbook = XLSX.read(data, { type: 'binary' });
      const firstSheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[firstSheetName];
      const json = XLSX.utils.sheet_to_json(worksheet);
      setExcelPreview(json);
    };
    reader.readAsBinaryString(file);
  };

  const handleProcessXlsxImport = () => {
    if (excelPreview.length === 0) return;

    const parsedFindings: AuditFinding[] = excelPreview.map((row, idx) => {
      const opdMatch = opdList.find(o => 
        o.nama.toLowerCase().includes((row['OPD'] || row['OPD Pengampu'] || '').toString().toLowerCase()) ||
        o.kode.toLowerCase() === (row['Kode OPD'] || '').toString().toLowerCase()
      ) || opdList[0];

      const rawJenis = (row['Jenis Temuan'] || row['Jenis'] || row['Kategori'] || '').toString();
      const jenisVal: JenisTemuan = rawJenis.toLowerCase().includes('admin') ? 'Temuan Administratif' : 'Temuan Keuangan';

      const namaPegawai = (row['Nama Pegawai'] || row['Nama'] || '').toString();
      return {
        id: `FIND-XLSX-${Date.now()}-${idx}`,
        noLhp: row['No LHP'] || row['NoLHP'] || `LHP/0${idx+1}/XLSX/2026`,
        tahun: Number(row['Tahun']) || 2026,
        jenisTemuan: jenisVal,
        kategori: jenisVal,
        opdId: opdMatch.id,
        opdNama: opdMatch.nama,
        opdEmail: opdMatch.email,
        judulTemuan: row['Judul Temuan'] || row['Judul'] || 'Temuan Hasil Import XLSX',
        detailTemuan: row['Detail'] || row['Uraian'] || 'Uraian temuan dari file Excel.',
        rekomendasi: row['Rekomendasi'] || 'Melakukan penyetoran atau pengembalian sesuai ketentuan.',
        nilaiRekomendasiRupiah: Number(row['Nilai Rekomendasi'] || row['Nominal Rp'] || 0),
        nilaiDisetorRupiah: Number(row['Nilai Disetor'] || 0),
        tglTemuan: new Date().toISOString().split('T')[0],
        tglBatasWaktu: row['Batas Waktu'] || hitungBatasWaktu(new Date().toISOString().split('T')[0], defaultJangkaWaktuHari),
        statusTindakLanjut: 'Belum TL',
        statusPengirimanEmail: 'Pending',
        isMendesak: false,
        pegawaiList: jenisVal === 'Temuan Keuangan' && namaPegawai
          ? [{ nama: namaPegawai, nip: (row['NIP'] || '').toString(), jabatan: (row['Jabatan'] || '').toString() }]
          : [],
        buktiList: [],
        logEmailList: []
      };
    });

    onAddMultipleFindings(parsedFindings);
    onClose();
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const opdObj = opdList.find(o => o.id === selectedOpdId) || opdList[0];

    const newFinding: AuditFinding = {
      id: `FIND-${Date.now()}`,
      noLhp,
      tahun,
      jenisTemuan,
      kategori: jenisTemuan,
      opdId: opdObj.id,
      opdNama: opdObj.nama,
      opdEmail: opdObj.email,
      judulTemuan,
      detailTemuan,
      rekomendasi,
      nilaiRekomendasiRupiah: jenisTemuan === 'Temuan Keuangan' ? nilaiRekomendasiRupiah : 0,
      nilaiDisetorRupiah: 0,
      tglTemuan: new Date().toISOString().split('T')[0],
      tglBatasWaktu,
      statusTindakLanjut: 'Belum TL',
      statusPengirimanEmail: 'Pending',
      isMendesak: false,
      pegawaiList: jenisTemuan === 'Temuan Keuangan' ? pegawaiList.filter(p => p.nama.trim()) : [],
      buktiList: [],
      logEmailList: []
    };

    onAddFinding(newFinding);
    onClose();
  };

  const updatePegawai = (idx: number, field: keyof Pegawai, value: string) => {
    setPegawaiList(prev => prev.map((p, i) => i === idx ? { ...p, [field]: value } : p));
  };

  const addPegawai = () => {
    setPegawaiList(prev => [...prev, { nama: '', nip: '', jabatan: '' }]);
  };

  const removePegawai = (idx: number) => {
    setPegawaiList(prev => prev.filter((_, i) => i !== idx));
  };

  const downloadSampleTemplate = () => {
    const templateData = [
      {
        'No LHP': 'LHP/08/INSP/2026',
        'Tahun': 2026,
        'OPD': 'Dinas Pekerjaan Umum dan Penataan Ruang (PUPR)',
        'Jenis Temuan': 'Temuan Keuangan',
        'Judul Temuan': 'Kelebihan Pembayaran Pekerjaan Jalan',
        'Detail': 'Kekurangan tebal aspal pada STA 02',
        'Rekomendasi': 'Menyetorkan kelebihan bayar Rp 50.000.000,- ke Kasda',
        'Nilai Rekomendasi': 50000000,
        'Batas Waktu': '2026-08-25',
        'Nama Pegawai': 'Hendra Wijaya',
        'NIP': '197508121999031002',
        'Jabatan': 'Kepala Dinas PUPR'
      },
      {
        'No LHP': 'LHP/12/INSP/2026',
        'Tahun': 2026,
        'OPD': 'Dinas Kesehatan',
        'Jenis Temuan': 'Temuan Administratif',
        'Judul Temuan': 'Kelengkapan Berita Acara Serah Terima Belum Lengkap',
        'Detail': 'Dokumen BAST alat kesehatan belum ditandatangani Panitia Penerima',
        'Rekomendasi': 'Melengkapi dokumen BAST dan merevisi SOP penerimaan barang',
        'Nilai Rekomendasi': 0,
        'Batas Waktu': '2026-09-15'
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template_Temuan');
    XLSX.writeFile(workbook, 'Template_Input_Temuan_SiGantiRugi.xlsx');
  };

  return (
    <div className="fixed inset-0 z-50 bg-[var(--overlay)] backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-[var(--surface)] w-full max-w-2xl rounded-2xl shadow-2xl border border-[var(--border)] overflow-hidden my-8">
        
        {/* Header Modal */}
        <div className="px-6 py-4 bg-[var(--bg-secondary)] text-[var(--text-primary)] flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <PlusCircle className="w-5 h-5 text-sky-400" />
            <h3 className="font-bold text-base">Input Data Temuan Audit Baru</h3>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="px-6 pt-4 flex space-x-2 border-b border-slate-100 font-semibold text-xs">
          <button
            onClick={() => setActiveMode('xlsx')}
            className={`pb-3 px-3 border-b-2 transition flex items-center gap-1.5 ${
              activeMode === 'xlsx' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <FileSpreadsheet className="w-4 h-4" />
            <span>Import File Excel (.xlsx)</span>
          </button>

          <button
            onClick={() => setActiveMode('manual')}
            className={`pb-3 px-3 border-b-2 transition flex items-center gap-1.5 ${
              activeMode === 'manual' 
                ? 'border-blue-600 text-blue-600 font-bold' 
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            <PlusCircle className="w-4 h-4" />
            <span>Input Form Manual</span>
          </button>
        </div>

        {/* Mode 1: XLSX Import */}
        {activeMode === 'xlsx' && (
          <div className="p-6 space-y-5">
            <div className="flex items-center justify-between bg-blue-50/80 p-3.5 rounded-xl border border-blue-200">
              <div className="text-xs text-blue-900">
                <span className="font-bold block">Unduh Format Template Excel:</span>
                Gunakan format kolom yang disesuaikan untuk memastikan data teridentifikasi dengan benar.
              </div>
              <button
                onClick={downloadSampleTemplate}
                className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shrink-0 flex items-center gap-1"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh Template</span>
              </button>
            </div>

            {/* Drag Drop Area */}
            <label className="block border-2 border-dashed border-slate-300 rounded-2xl p-8 text-center hover:border-blue-500 hover:bg-blue-50/30 transition cursor-pointer">
              <Upload className="w-10 h-10 text-slate-400 mx-auto mb-2" />
              <span className="block text-xs font-bold text-slate-700">
                Pilih atau Drag File Excel (.xlsx, .xls)
                <input 
                  type="file" 
                  accept=".xlsx, .xls" 
                  onChange={handleFileUpload} 
                  className="hidden" 
                />
              </span>
              <span className="text-[11px] text-slate-400 mt-1">
                {importFileName ? `File Terpilih: ${importFileName}` : 'Ukuran maksimal 10MB'}
              </span>
            </label>

            {/* Preview Parsed Items */}
            {excelPreview.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800 flex items-center justify-between">
                  <span>Pratinjau Data Impor ({excelPreview.length} Baris Data)</span>
                  <span className="text-emerald-600 font-normal">Siap Diimpor</span>
                </h4>
                <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-xl divide-y text-xs">
                  {excelPreview.map((row, idx) => (
                    <div key={idx} className="p-2.5 hover:bg-slate-50 flex items-center justify-between">
                      <div>
                        <span className="font-bold text-slate-900">{row['No LHP'] || row['NoLHP'] || 'No LHP Auto'}</span>
                        <span className="text-slate-500 block text-[11px]">{row['OPD'] || 'OPD'} — {row['Judul Temuan'] || 'Judul'}</span>
                      </div>
                      <span className="font-bold text-emerald-600 font-mono">
                        Rp {Number(row['Nilai Rekomendasi'] || 0).toLocaleString('id-ID')}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
              <button onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700">
                Batal
              </button>
              <button
                onClick={handleProcessXlsxImport}
                disabled={excelPreview.length === 0}
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold shadow-md disabled:opacity-50"
              >
                Simpan & Import {excelPreview.length} Data
              </button>
            </div>
          </div>
        )}

        {/* Mode 2: Manual Form */}
        {activeMode === 'manual' && (
          <form onSubmit={handleManualSubmit} className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nomor LHP</label>
                <input 
                  type="text" 
                  required
                  value={noLhp} 
                  onChange={(e) => setNoLhp(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Tahun LHP</label>
                <input 
                  type="number" 
                  required
                  value={tahun} 
                  onChange={(e) => setTahun(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">OPD Pengampu (Perangkat Daerah)</label>
                <div className="relative">
                  <select
                    value={selectedOpdId}
                    onChange={(e) => setSelectedOpdId(e.target.value)}
                    className="w-full p-2.5 pr-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none appearance-none cursor-pointer"
                  >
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
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Jenis Temuan Audit</label>
                <div className="relative">
                  <select
                    value={jenisTemuan}
                    onChange={(e) => setJenisTemuan(e.target.value as JenisTemuan)}
                    className="w-full p-2.5 pr-8 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition focus:outline-none appearance-none cursor-pointer"
                  >
                    <option value="Temuan Keuangan">💰 Temuan Keuangan (Setoran Kasda)</option>
                    <option value="Temuan Administratif">📋 Temuan Administratif (Dokumen / SOP)</option>
                  </select>
                  <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2.5 text-slate-400">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path></svg>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Judul Temuan</label>
              <input 
                type="text" 
                required
                placeholder="Contoh: Kelebihan Pembayaran Pekerjaan Fisik Gedung..."
                value={judulTemuan} 
                onChange={(e) => setJudulTemuan(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1">Rekomendasi Inspektorat</label>
              <textarea 
                required
                rows={2}
                placeholder="Uraian langkah tindak lanjut yang harus dilakukan OPD..."
                value={rekomendasi} 
                onChange={(e) => setRekomendasi(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Nilai Rekomendasi Kerugian (Rp)</label>
                <input 
                  type="number" 
                  value={nilaiRekomendasiRupiah} 
                  onChange={(e) => setNilaiRekomendasiRupiah(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1">Batas Waktu Penyelesaian</label>
                <input 
                  type="date" 
                  required
                  value={tglBatasWaktu} 
                  onChange={(e) => setTglBatasWaktu(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono"
                />
              </div>
            </div>

{jenisTemuan === 'Temuan Keuangan' && (
              <div className="border border-amber-200 rounded-xl p-4 bg-amber-50/50 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <User className="w-4 h-4 text-amber-600" />
                    Data Pegawai Penanggung Jawab
                  </label>
                  <button
                    type="button"
                    onClick={addPegawai}
                    className="text-[11px] font-bold text-amber-700 hover:text-amber-900 flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Tambah Pegawai
                  </button>
                </div>
                {pegawaiList.map((p, idx) => (
                  <div key={idx} className="grid grid-cols-1 sm:grid-cols-3 gap-2 items-start">
                    <input
                      type="text"
                      placeholder="Nama Lengkap"
                      value={p.nama}
                      onChange={(e) => updatePegawai(idx, 'nama', e.target.value)}
                      className="w-full p-2 bg-white border border-amber-200 rounded-lg text-xs"
                    />
                    <input
                      type="text"
                      placeholder="NIP"
                      value={p.nip}
                      onChange={(e) => updatePegawai(idx, 'nip', e.target.value)}
                      className="w-full p-2 bg-white border border-amber-200 rounded-lg text-xs font-mono"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Jabatan"
                        value={p.jabatan}
                        onChange={(e) => updatePegawai(idx, 'jabatan', e.target.value)}
                        className="w-full p-2 bg-white border border-amber-200 rounded-lg text-xs"
                      />
                      {pegawaiList.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removePegawai(idx)}
                          className="p-2 text-rose-500 hover:text-rose-700 shrink-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
              <button type="button" onClick={onClose} className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-semibold text-slate-700">
                Batal
              </button>
              <button type="submit" className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md">
                Simpan Temuan Baru
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
