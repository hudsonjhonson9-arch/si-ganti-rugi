export interface Pegawai {
  nama: string;
  nip: string;
  jabatan: string;
}

export type UserRole = 'admin' | 'opd' | 'pimpinan';

export type StatusTindakLanjut = 'Belum TL' | 'Proses TL' | 'Sesuai' | 'Ditolak';

export type StatusPengirimanEmail = 'Terkirim' | 'Gagal' | 'Pending' | 'Proses';

export type JenisTemuan = 'Temuan Keuangan' | 'Temuan Administratif';

export interface OPD {
  id: string;
  nama: string;
  kode: string;
  email: string;
  telepon: string;
  penanggungJawab: string;
  nip: string;
  passwordDefault: string;
  totalTemuan: number;
  totalSelesai: number;
}

export interface BuktiTindakLanjut {
  id: string;
  namaDokumen: string;
  tglUpload: string;
  keterangan: string;
  fileUrl?: string;
  ukuranFile?: string;
  nilaiSetorRupiah?: number;
  statusVerifikasi: 'Menunggu Verifikasi' | 'Disetujui' | 'Ditolak';
  catatanAuditor?: string;
}

export interface LogEmail {
  id: string;
  tglKirim: string;
  penerimaEmail: string;
  subjek: string;
  status: StatusPengirimanEmail;
  pesanLog: string;
  sumberTrigger: 'Cron Otomatis' | 'Trigger Manual' | 'Notifikasi Mendesak' | 'Laporan Berkala';
  kendalaTeknis?: string;
}

export interface LogVerifikasiHarian {
  id: string;
  tanggal: string;
  verifikator: string;
  statusLog: 'Lengkap' | 'Perlu Perhatian' | 'Kendala Email';
  jumlahEmailTerkirim: number;
  jumlahEmailGagal: number;
  catatanHarian: string;
}

export interface AuditFinding {
  id: string;
  noLhp: string;
  tahun: number;
  jenisTemuan: JenisTemuan;
  kategori?: JenisTemuan;
  opdId: string;
  opdNama: string;
  opdEmail: string;
  judulTemuan: string;
  detailTemuan: string;
  rekomendasi: string;
  nilaiRekomendasiRupiah: number;
  nilaiDisetorRupiah: number;
  tglTemuan: string;
  tglBatasWaktu: string;
  statusTindakLanjut: StatusTindakLanjut;
  statusPengirimanEmail: StatusPengirimanEmail;
  tglPengirimanTerakhir?: string;
  catatanVerifikasiAuditor?: string;
  isMendesak: boolean;
  pegawaiList: Pegawai[];
  buktiList: BuktiTindakLanjut[];
  logEmailList: LogEmail[];
}

export interface SmtpConfig {
  useGmailApi: boolean;
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  senderName: string;
  enableFailureAlert: boolean;
  failureAlertRecipient: string;
  defaultJangkaWaktuHari: number;
  cronInterval: 'Setiap Hari (08.00)' | 'Setiap Hari (12.00)' | 'Setiap 12 Jam' | 'Setiap Jam';
  googleSheetUrl: string;
  appsScriptDeploymentId: string;
  isSheetSynced: boolean;
  lastSheetSyncTime?: string;
}

export interface EmailTemplate {
  subjek: string;
  body: string;
}

export interface UrgentNotification {
  id: string;
  findingId: string;
  noLhp: string;
  opdNama: string;
  judul: string;
  pesan: string;
  tingkatUrget: 'Tinggi' | 'Sedang' | 'Kritis';
  tglDibuat: string;
  isRead: boolean;
}

export interface ExecutiveSummaryStats {
  totalFindings: number;
  totalSelesai: number;
  totalProses: number;
  totalBelum: number;
  totalDitolak: number;
  totalRupiahRekomendasi: number;
  totalRupiahDisetor: number;
  persentasePenyelesaian: number;
  persentasePemulihanKeuangan: number;
  totalMendesak: number;
}
