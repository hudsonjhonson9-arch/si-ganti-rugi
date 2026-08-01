import * as XLSX from 'xlsx';
import type { OPD } from '../types';

export interface LhpMeta {
  kabupaten: string;
  tahun: string;
  nomorLhp: string;
  tanggalTerbit: string;
  tglBatasWaktuDraft: string;
}

export interface LhpFindingDraft {
  noLhp: string;
  judul: string;
  detail: string;
  rekomendasi: string;
  nilaiRekomendasi: number;
  opdId: string;
  opdNama: string;
  pegawaiList?: { nama: string; nip: string; jabatan: string }[];
}

export interface LhpParseResult {
  meta: LhpMeta;
  findings: LhpFindingDraft[];
}

const BULAN: Record<string, string> = {
  januari: '01', februari: '02', maret: '03', april: '04', mei: '05', juni: '06',
  juli: '07', agustus: '08', september: '09', oktober: '10', november: '11', desember: '12'
};

// "11 Juni 2025" -> "2025-06-11"
function parseIdDate(text: string): string {
  const m = text.match(/(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})/);
  if (!m) return '';
  const bln = BULAN[m[2].toLowerCase()];
  if (!bln) return '';
  return `${m[3]}-${bln}-${m[1].padStart(2, '0')}`;
}

function addDays(dateStr: string, days: number): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

function toRupiah(cell: unknown): number {
  if (typeof cell === 'number') return isFinite(cell) ? cell : 0;
  const t = String(cell ?? '');
  const m = t.match(/Rp\.?\s*([\d.,]+)/);
  if (!m) return 0;
  const n = Number(m[1].replace(/\./g, '').replace(/,.*$/, ''));
  return isNaN(n) ? 0 : n;
}

function normOpd(s: string): string {
  return String(s).replace(/\s*:\s*$/, '').trim().toLowerCase().replace(/\s+/g, ' ');
}

function findOpd(opdList: OPD[], rawName: string): OPD | undefined {
  const n = normOpd(rawName);
  if (!n) return undefined;
  return opdList.find(o => normOpd(o.nama) === n)
    || opdList.find(o => normOpd(o.nama).includes(n) || n.includes(normOpd(o.nama)));
}

// Format flat-table (template impor OPD/LKPD): baris 1 = header kolom, tiap baris = satu temuan.
function parseFlatTable(rows: (string | number)[][], opdList: OPD[]): LhpParseResult {
  const hdr = rows[0].map(c => String(c ?? '').trim().toLowerCase());
  const col = (names: string[]) => hdr.findIndex(h => names.some(x => h.startsWith(x)));

  const cNoLhp = col(['no lhp']), cTahun = col(['tahun']), cOpd = col(['opd']),
    cJudul = col(['judul temuan']), cDetail = col(['detail', 'uraian']),
    cRekom = col(['rekomendasi']), cNilai = col(['nilai rekomendasi', 'nominal']),
    cNama = col(['nama pegawai', 'nama']), cNip = col(['nip']), cJab = col(['jabatan']);

  const dataRows = rows.slice(1).filter(r => r.some((c, j) => j <= 7 && String(c).trim() !== ''));
  const noLhp0 = String(dataRows[0]?.[cNoLhp] ?? '').trim();
  const tahun0 = String(dataRows[0]?.[cTahun] ?? '').trim();

  const findings: LhpFindingDraft[] = dataRows.map((r) => {
    const rawOpd = String(r[cOpd] ?? '').trim();
    // baris naratif (ringkasan lintas OPD): OPD diisi paragraf panjang, bukan nama entitas
    const isNarrative = rawOpd.length > 60;
    const opdMatch = isNarrative ? undefined : findOpd(opdList, rawOpd);
    const detail = String(r[cDetail] ?? '').trim();
    return {
      noLhp: String(r[cNoLhp] ?? '').trim() || noLhp0 || `LHP-${tahun0}`,
      judul: String(r[cJudul] ?? '').trim(),
      detail: detail && detail !== 'No.' ? detail : (isNarrative ? rawOpd : ''),
      rekomendasi: String(r[cRekom] ?? '').trim(),
      nilaiRekomendasi: Number(r[cNilai]) || 0,
      opdId: opdMatch?.id ?? '',
      opdNama: opdMatch?.nama ?? (isNarrative ? '' : rawOpd),
      pegawaiList: (cNama >= 0 && String(r[cNama] ?? '').trim())
        ? [{ nama: String(r[cNama]).trim(), nip: String(r[cNip] ?? '').trim(), jabatan: String(r[cJab] ?? '').trim() }]
        : []
    };
  });

  const meta: LhpMeta = {
    kabupaten: '',
    tahun: tahun0,
    nomorLhp: noLhp0,
    tanggalTerbit: '',
    tglBatasWaktuDraft: ''
  };
  return { meta, findings };
}

export function parseLhpWorkbook(wb: XLSX.WorkBook, opdList: OPD[]): LhpParseResult {
  const ws = wb.Sheets[wb.SheetNames[0]];
  const rows = XLSX.utils.sheet_to_json<(string | number)[]>(ws, { header: 1, defval: '' });
  const cell = (r: number, c: number) => String(rows[r]?.[c] ?? '').trim();

  // Format flat-table (template impor): baris pertama adalah header kolom.
  const hdrFlat = rows[0].map(c => String(c ?? '').trim().toLowerCase());
  if (hdrFlat.some(h => h.startsWith('no lhp')) && hdrFlat.some(h => h.startsWith('judul'))) {
    return parseFlatTable(rows, opdList);
  }

  const meta: LhpMeta = { kabupaten: '', tahun: '', nomorLhp: '', tanggalTerbit: '', tglBatasWaktuDraft: '' };
  for (let i = 0; i < Math.min(rows.length, 14); i++) {
    const t = rows[i].join(' ');
    if (!meta.kabupaten) meta.kabupaten = t.match(/Kabupaten\s+([A-Za-z\s]+?)\s+Tahun/)?.[1].trim() ?? '';
    if (!meta.tahun) meta.tahun = t.match(/Tahun\s+(\d{4})/)?.[1] ?? '';
    if (!meta.nomorLhp) meta.nomorLhp = t.match(/Nomor\s*:\s*([^\s]+)/)?.[1] ?? '';
    if (!meta.tanggalTerbit) {
      const m = t.match(/Tanggal\s*:\s*([^\s].*?)(?:\s{2,}|$)/);
      if (m && m[1].trim().length > 3) meta.tanggalTerbit = m[1].trim();
    }
  }
  meta.tglBatasWaktuDraft = addDays(parseIdDate(meta.tanggalTerbit), 60);

  // tiap blok temuan diawali baris rekomendasi "BPK merekomendasikan" (kolom F / index 5);
  // regex longgar agar tetap tertangkap walau ada typo seperti "merekomendasikab"
  const starts: number[] = [];
  rows.forEach((r, i) => {
    if (/^BPK\s+merekomendasi/i.test(String(r[5] ?? '').trim())) starts.push(i);
  });

  const isEntityName = (s: string) => /^(Dinas|Badan|SD|SMP|SMA|SMK|Kecamatan|Sekretariat|Puskesmas|Satuan|Rumah Sakit)/i.test(s);

  const findings = starts.map((s, idx) => {
    const e = idx + 1 < starts.length ? starts[idx + 1] : rows.length;
    const cells: { j: number; c: unknown }[] = [];
    for (let i = s; i < e; i++) {
      // lewati baris total/rangkuman (hanya berisi angka, tanpa label teks di kolom 0-8)
      const hasText = rows[i].some((c, j) => j <= 8 && String(c).trim() !== '');
      if (!hasText) continue;
      rows[i].forEach((c, j) => { if (String(c).trim() !== '') cells.push({ j, c }); });
    }

    // judul = baris bernomor temuan (angka polos di kolom 0/1) tepat di atas/awal blok
    let judul = '';
    for (let r = s; r >= Math.max(0, s - 3) && !judul; r--) {
      const c0 = String(rows[r]?.[0] ?? '').trim();
      const c1 = String(rows[r]?.[1] ?? '').trim();
      const c2 = String(rows[r]?.[2] ?? '').trim();
      if (/^\d+$/.test(c0)) judul = c1 || c2;
      else if (/^\d+$/.test(c1)) judul = c2 || c0;
    }
    if (!judul) judul = cells.filter(x => x.j <= 2).map(x => String(x.c).trim()).join(' ').replace(/^\d+\s+/, '');
    judul = judul.replace(/\s+/g, ' ').trim();

    const detail = cells.filter(x => x.j === 1).map(x => String(x.c).trim())
      .filter(t => !/^[\d\-.a-z]+$/i.test(t)).join(' ');
    const rekom = cells.filter(x => x.j === 5).map(x => String(x.c).trim()).join(' ');

    // nilai: kolom 9 (Nilai Kerugian); fallback nilai teks terbesar bila kosong
    const col9 = cells.filter(x => x.j === 9).map(x => toRupiah(x.c)).filter(v => v > 0);
    const nilai = col9.length
      ? col9.reduce((a, b) => Math.max(a, b), 0)
      : cells.reduce((a, x) => Math.max(a, toRupiah(x.c)), 0);

    const entityNames = [...new Set(
      cells.filter(x => (x.j === 1 || x.j === 2) && isEntityName(String(x.c).trim()))
        .map(x => String(x.c).trim())
    )];
    const opdMatch = entityNames.map(n => opdList.find(o => o.nama.includes(n) || n.includes(o.nama))).find(Boolean);

    return {
      noLhp: meta.nomorLhp || `LHP-${idx + 1}`,
      judul,
      detail,
      rekomendasi: rekom,
      nilaiRekomendasi: nilai,
      opdId: opdMatch?.id ?? '',
      opdNama: opdMatch?.nama ?? ''
    };
  });

  return { meta, findings };
}
