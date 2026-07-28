import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { AuditFinding, ExecutiveSummaryStats, LogVerifikasiHarian } from '../types';

export function exportFindingsToExcel(findings: AuditFinding[], fileName: string = 'Data_Temuan_SiGantiRugi.xlsx') {
  const exportData = findings.map((f, idx) => ({
    No: idx + 1,
    'No LHP': f.noLhp,
    Tahun: f.tahun,
    'OPD Pengampu': f.opdNama,
    Email: f.opdEmail,
    'Kategori Temuan': f.kategori,
    'Judul Temuan': f.judulTemuan,
    Rekomendasi: f.rekomendasi,
    'Nilai Rekomendasi (Rp)': f.nilaiRekomendasiRupiah,
    'Nilai Disetor (Rp)': f.nilaiDisetorRupiah,
    'Sisa Rekomendasi (Rp)': Math.max(0, f.nilaiRekomendasiRupiah - f.nilaiDisetorRupiah),
    'Batas Waktu': f.tglBatasWaktu,
    'Status Tindak Lanjut': f.statusTindakLanjut,
    'Status Email Pengingat': f.statusPengirimanEmail,
    'Mendesak?': f.isMendesak ? 'Ya' : 'Tidak',
    'Catatan Auditor': f.catatanVerifikasiAuditor || '-'
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Temuan Audit');

  // Auto-fit column width
  const colWidths = [
    { wch: 5 },  // No
    { wch: 18 }, // No LHP
    { wch: 8 },  // Tahun
    { wch: 35 }, // OPD
    { wch: 25 }, // Email
    { wch: 20 }, // Kategori
    { wch: 40 }, // Judul
    { wch: 45 }, // Rekomendasi
    { wch: 20 }, // Nilai Rek
    { wch: 20 }, // Nilai Setor
    { wch: 20 }, // Sisa
    { wch: 15 }, // Batas
    { wch: 18 }, // Status TL
    { wch: 18 }, // Status Email
    { wch: 10 }, // Mendesak
    { wch: 30 }  // Catatan
  ];
  worksheet['!cols'] = colWidths;

  XLSX.writeFile(workbook, fileName);
}

export function exportExecutivePdf(findings: AuditFinding[], stats: ExecutiveSummaryStats) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });

  // Header
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, 297, 24, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text('SIGANTIRUGI - LAPORAN EKSEKUTIF TINDAK LANJUT TEMUAN KERUGIAN DAERAH', 14, 13);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(`Dicetak Pada: ${new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} | Inspektorat Daerah`, 14, 19);

  // Stats Box Summary
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('RINGKASAN KINERJA TINDAK LANJUT (SUMMARY)', 14, 32);

  const formatRp = (val: number) => `Rp ${val.toLocaleString('id-ID')}`;

  autoTable(doc, {
    startY: 36,
    head: [['Indikator Kinerja', 'Jumlah / Nilai', 'Persentase / Status']],
    body: [
      ['Total Temuan LHP Audit', `${stats.totalFindings} Temuan`, '100%'],
      ['Temuan Selesai (Sesuai)', `${stats.totalSelesai} Temuan`, `${stats.persentasePenyelesaian.toFixed(1)}% Penyelesaian`],
      ['Temuan Dalam Proses (Proses TL)', `${stats.totalProses} Temuan`, 'Proses Verifikasi / Setoran'],
      ['Temuan Belum Ditindaklanjuti', `${stats.totalBelum} Temuan`, 'Perlu Penanganan Khusus'],
      ['Total Rekomendasi Kerugian Daerah', formatRp(stats.totalRupiahRekomendasi), 'Target Pemulihan Keuangan'],
      ['Total Kerugian Daerah Disetor ke Kasda', formatRp(stats.totalRupiahDisetor), `${stats.persentasePemulihanKeuangan.toFixed(1)}% Pemulihan Keuangan`],
      ['Sisa Kerugian Daerah Belum Disetor', formatRp(Math.max(0, stats.totalRupiahRekomendasi - stats.totalRupiahDisetor)), 'Tunggakan Keuangan Daerah']
    ],
    theme: 'grid',
    headStyles: { fillColor: [37, 99, 235], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 9, cellPadding: 2 }
  });

  // Table Findings List
  const finalY = (doc as any).lastAutoTable.finalY || 100;
  doc.setFontSize(12);
  doc.setFont('helvetica', 'bold');
  doc.text('DAFTAR DETAIL TEMUAN AUDIT PER OPD', 14, finalY + 10);

  const tableRows = findings.map((f, i) => [
    i + 1,
    f.noLhp,
    f.opdNama,
    f.kategori,
    f.judulTemuan.length > 35 ? f.judulTemuan.substring(0, 35) + '...' : f.judulTemuan,
    formatRp(f.nilaiRekomendasiRupiah),
    formatRp(f.nilaiDisetorRupiah),
    f.tglBatasWaktu,
    f.statusTindakLanjut
  ]);

  autoTable(doc, {
    startY: finalY + 14,
    head: [['No', 'No LHP', 'OPD Pengampu', 'Kategori', 'Judul Temuan', 'Rekomendasi (Rp)', 'Disetor (Rp)', 'Batas Waktu', 'Status']],
    body: tableRows,
    theme: 'striped',
    headStyles: { fillColor: [15, 23, 42], textColor: 255, fontStyle: 'bold' },
    styles: { fontSize: 8, cellPadding: 2.5 },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 30 },
      2: { cellWidth: 50 },
      3: { cellWidth: 30 },
      4: { cellWidth: 55 },
      5: { cellWidth: 30 },
      6: { cellWidth: 30 },
      7: { cellWidth: 22 },
      8: { cellWidth: 22 }
    }
  });

  // Footer Signature
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(100, 116, 139);
    doc.text(`Dokumen Resmi SiGantiRugi - Halaman ${i} dari ${pageCount}`, 14, 202);
    doc.text('Inspektorat Daerah Kabupaten/Kota - Sistem Informasi Pengawasan Kerugian Daerah', 190, 202);
  }

  doc.save(`Laporan_Eksekutif_SiGantiRugi_${new Date().toISOString().split('T')[0]}.pdf`);
}

export function exportDailyLogsToExcel(logs: LogVerifikasiHarian[], fileName: string = 'Log_Pengiriman_Harian_GAS.xlsx') {
  const exportData = logs.map((log, idx) => ({
    No: idx + 1,
    Tanggal: log.tanggal,
    Verifikator: log.verifikator,
    'Status Log': log.statusLog,
    'Jumlah Email Terkirim': log.jumlahEmailTerkirim,
    'Jumlah Email Gagal': log.jumlahEmailGagal,
    Catatan: log.catatanHarian
  }));

  const worksheet = XLSX.utils.json_to_sheet(exportData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Log Harian GAS');
  XLSX.writeFile(workbook, fileName);
}
