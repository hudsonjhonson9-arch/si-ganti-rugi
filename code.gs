/**
 * SiGantiRugi - Google Apps Script (GAS) Automation & Database Setup System
 * Target Spreadsheet: https://docs.google.com/spreadsheets/d/164l3E3jhYQI-2Q-CukpSLO2_y1LlakVGmF65HcRuH8A/edit
 */

// Konfigurasi Utama
const CONFIG = {
  SPREADSHEET_ID: "164l3E3jhYQI-2Q-CukpSLO2_y1LlakVGmF65HcRuH8A",
  SHEET_TEMUAN: "Data_Temuan",
  SHEET_OPD: "Master_OPD",
  SHEET_LOG_EMAIL: "Log_Email",
  SHEET_LOG_HARIAN: "Log_Verifikasi_Harian",
SHEET_TEMPLATE: "Email_Template",
  SHEET_CONFIG: "Config",
  ADMIN_EMAIL: "admin.inspektorat@kab.go.id",
  SENDER_NAME: "SiGantiRugi - Pengingat Kerugian Daerah"
};

const DEFAULT_TEMPLATE = {
  subjek: "[SiGantiRugi] Pengingat Tindak Lanjut Temuan: @OPD_NAMA",
  body: `Yth. Pimpinan @OPD_NAMA,

Melalui sistem SiGantiRugi, kami mengingatkan kewajiban tindak lanjut temuan LHP sebagai berikut:

@DAFTAR_TEMUAN

Mohon segera menindaklanjuti seluruh temuan di atas dan mengunggah bukti penyetoran / tindak lanjut melalui portal SiGantiRugi sebelum batas waktu masing-masing temuan.

Atas perhatian dan kerjasamanya kami ucapkan terima kasih.

Inspektorat Daerah`
};

/**
 * 🛠️ OTOMATISASI BUAT & RESET KOLOM DATABASE SPREADSHEET
 * Jalankan fungsi ini di Apps Script Editor untuk mereset dan memformat ulang seluruh tabel database.
 */
function setupSpreadsheetDatabase() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  
  // 1. Sheet Data_Temuan
  let sheetTemuan = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  if (!sheetTemuan) {
    sheetTemuan = ss.insertSheet(CONFIG.SHEET_TEMUAN);
  } else {
    sheetTemuan.clear();
  }
  
  const headersTemuan = [
    "ID_TEMUAN", "NO_LHP", "TAHUN", "JENIS_TEMUAN", "KODE_OPD", "NAMA_OPD", "EMAIL_OPD",
    "JUDUL_TEMUAN", "DETAIL_TEMUAN", "REKOMENDASI", "NILAI_REKOMENDASI_RUPIAH",
    "NILAI_DISETOR_RUPIAH", "SISA_KERUGIAN_RUPIAH", "TGL_TEMUAN", "BATAS_WAKTU_TL",
    "STATUS_TINDAK_LANJUT", "STATUS_EMAIL", "TGL_EMAIL_TERAKHIR", "MENDESAK",
    "NAMA_PEGAWAI", "NIP_PEGAWAI", "JABATAN_PEGAWAI"
  ];
  sheetTemuan.getRange(1, 1, 1, headersTemuan.length)
    .setValues([headersTemuan])
    .setBackground("#1e3a8a")
    .setFontColor("#ffffff")
    .setFontWeight("bold");

  const sampleTemuan = [
    ["FIND-001", "LHP/01/INSP/2026", 2026, "Temuan Keuangan", "DPUPR", "Dinas Pekerjaan Umum dan Penataan Ruang (PUPR)", "dinaspupr.kab@gmail.com", "Kelebihan Pembayaran Pekerjaan Preservasi Jalan Paket 3", "Kekurangan volume pekerjaan aspal pada Sta 02+400", "Menyetor kelebihan pembayaran ke Kas Daerah", 145500000, 100000000, 45500000, "2026-02-10", "2026-08-05", "Proses TL", "Terkirim", "2026-07-27 08:00:12", "YA", "Ir. Hendra Wijaya, M.T.", "197508121999031002", "Kepala Dinas PUPR"],
    ["FIND-002", "LHP/02/INSP/2026", 2026, "Temuan Keuangan", "DINKES", "Dinas Kesehatan", "dinkes.kabupaten@gmail.com", "Keterlambatan Penyerahan Alkes", "Terlambat 18 hari pengadaan unit alkes", "Setor denda keterlambatan Rp 38.200.000 ke Kasda", 38200000, 38200000, 0, "2026-03-01", "2026-07-15", "Sesuai", "Terkirim", "2026-07-16 08:00:00", "TIDAK", "dr. Ratna Pertiwi, M.Kes.", "198003152005012004", "Kepala Dinas Kesehatan"],
    ["FIND-003", "LHP/03/INSP/2026", 2026, "Temuan Keuangan", "DISDIK", "Dinas Pendidikan dan Kebudayaan", "disdikbud.kab@gmail.com", "Pemborosan Sewa Gedung Pelatihan", "Harga sewa gedung melebihi SSH daerah", "Memperhitung selisih harga sewa Rp 25.000.000", 25000000, 0, 25000000, "2026-04-12", "2026-07-30", "Belum TL", "Gagal", "2026-07-27 08:00:15", "YA", "Drs. Ahmad Sanusi, M.Pd.", "196811201994021001", "Kepala Dinas Pendidikan"],
    ["FIND-004", "LHP/04/INSP/2026", 2026, "Temuan Administratif", "BPKAD", "Badan Pengelola Keuangan dan Aset Daerah", "bpkad.keuangan@gmail.com", "Pencatatan Aset Tetap Tidak Sesuai KIB", "15 unit komputer operasional belum masuk KIB B", "Inventarisasi ulang dan perbarui SIMDA Aset", 0, 0, 0, "2026-05-20", "2026-08-20", "Proses TL", "Terkirim", "2026-07-27 08:00:20", "TIDAK", "", "", ""],
    ["FIND-005", "LHP/05/INSP/2026", 2026, "Temuan Administratif", "DISHUB", "Dinas Perhubungan", "dishub.pengawasan@gmail.com", "Kelengkapan LPJ Operasional Kendaraan", "Kuitansi belum dibubuhi stempel sah", "Melengkapi stempel dan pengesahan LPJ T1", 0, 0, 0, "2026-06-02", "2026-08-10", "Sesuai", "Terkirim", "2026-07-25 10:15:00", "TIDAK", "", "", ""]
  ];
  sheetTemuan.getRange(2, 1, sampleTemuan.length, headersTemuan.length).setValues(sampleTemuan);

  // Dropdown Validation
  const ruleJenisTemuan = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Temuan Keuangan", "Temuan Administratif"], true)
    .setAllowInvalid(false)
    .build();
  sheetTemuan.getRange("D2:D100").setDataValidation(ruleJenisTemuan);

  const ruleStatusTL = SpreadsheetApp.newDataValidation()
    .requireValueInList(["Belum TL", "Proses TL", "Sesuai", "Ditolak"], true)
    .setAllowInvalid(false)
    .build();
  sheetTemuan.getRange("P2:P100").setDataValidation(ruleStatusTL);

  // 2. Sheet Master_OPD
  let sheetOpd = ss.getSheetByName(CONFIG.SHEET_OPD);
  if (!sheetOpd) {
    sheetOpd = ss.insertSheet(CONFIG.SHEET_OPD);
  } else {
    sheetOpd.clear();
  }
  const headersOpd = ["KODE_OPD", "NAMA_OPD", "EMAIL_OFFICIAL", "TELEPON", "PENANGGUNG_JAWAB", "NIP"];
  sheetOpd.getRange(1, 1, 1, headersOpd.length).setValues([headersOpd])
    .setBackground("#065f46").setFontColor("#ffffff").setFontWeight("bold");

  const sampleOpd = [
    ["DPUPR", "Dinas Pekerjaan Umum dan Penataan Ruang (PUPR)", "dinaspupr.kab@gmail.com", "0812-3456-7890", "Ir. Hendra Wijaya, M.T.", "197508121999031002"],
    ["DINKES", "Dinas Kesehatan", "dinkes.kabupaten@gmail.com", "0813-9876-5432", "dr. Ratna Pertiwi, M.Kes.", "198003152005012004"],
    ["DISDIK", "Dinas Pendidikan dan Kebudayaan", "disdikbud.kab@gmail.com", "0821-1122-3344", "Drs. Ahmad Sanusi, M.Pd.", "196811201994021001"],
    ["BPKAD", "Badan Pengelola Keuangan dan Aset Daerah (BPKAD)", "bpkad.keuangan@gmail.com", "0852-4455-6677", "Siti Nurhaliza, S.E., M.Si.", "197902102003122005"],
    ["DISHUB", "Dinas Perhubungan", "dishub.pengawasan@gmail.com", "0819-7788-9900", "Bambang Kusuma, S.Sos.", "197204051998031003"]
  ];
  sheetOpd.getRange(2, 1, sampleOpd.length, headersOpd.length).setValues(sampleOpd);

  // 3. Sheet Log_Email
  let sheetLog = ss.getSheetByName(CONFIG.SHEET_LOG_EMAIL);
  if (!sheetLog) {
    sheetLog = ss.insertSheet(CONFIG.SHEET_LOG_EMAIL);
  } else {
    sheetLog.clear();
  }
  const headersLog = ["TIMESTAMP", "PENERIMA_EMAIL", "SUBJEK", "STATUS", "PESAN_LOG", "SUMBER_TRIGGER"];
  sheetLog.getRange(1, 1, 1, headersLog.length).setValues([headersLog])
    .setBackground("#3730a3").setFontColor("#ffffff").setFontWeight("bold");

  // 4. Sheet Log_Verifikasi_Harian
  let sheetHarian = ss.getSheetByName(CONFIG.SHEET_LOG_HARIAN);
  if (!sheetHarian) {
    sheetHarian = ss.insertSheet(CONFIG.SHEET_LOG_HARIAN);
  } else {
    sheetHarian.clear();
  }
  const headersHarian = ["TANGGAL", "VERIFIKATOR", "STATUS_LOG", "JUMLAH_EMAIL_TERKIRIM", "JUMLAH_EMAIL_GAGAL", "CATATAN"];
  sheetHarian.getRange(1, 1, 1, headersHarian.length).setValues([headersHarian])
    .setBackground("#701a75").setFontColor("#ffffff").setFontWeight("bold");

  // 5. Sheet Users (Login Authentication)
  let sheetUsers = ss.getSheetByName("Users");
  if (!sheetUsers) {
    sheetUsers = ss.insertSheet("Users");
  } else {
    sheetUsers.clear();
  }
  const headersUsers = ["USERNAME", "PASSWORD", "ROLE", "NAMA"];
  sheetUsers.getRange(1, 1, 1, headersUsers.length).setValues([headersUsers])
    .setBackground("#7c3aed").setFontColor("#ffffff").setFontWeight("bold");
  sheetUsers.getRange(2, 1, 1, 4).setValues([
    ["inspektoratsumbabarat", "admin123", "admin", "Inspektorat Sumba Barat"]
  ]);

  sheetTemplate.getRange(1, 1, 1, 2).setValues([["SUBJEK", "ISI_EMAIL"]])
    .setBackground("#0369a1").setFontColor("#ffffff").setFontWeight("bold");
  sheetTemplate.getRange(2, 1, 1, 2).setValues([[DEFAULT_TEMPLATE.subjek, DEFAULT_TEMPLATE.body]]);

  // 7. Sheet Config (Pengaturan Jangka Waktu & Interval Pengingat)
  let sheetConfig = ss.getSheetByName(CONFIG.SHEET_CONFIG);
  if (!sheetConfig) {
    sheetConfig = ss.insertSheet(CONFIG.SHEET_CONFIG);
  } else {
    sheetConfig.clear();
  }
  const headersConfig = ["KEY", "VALUE"];
  sheetConfig.getRange(1, 1, 1, 2).setValues([headersConfig])
    .setBackground("#b45309").setFontColor("#ffffff").setFontWeight("bold");
  sheetConfig.getRange(2, 1, 2, 2).setValues([
    ["defaultJangkaWaktuHari", "60"],
    ["cronInterval", "Setiap Hari (08.00)"]
  ]);

  Logger.log("✅ Database Spreadsheet SiGantiRugi berhasil dibuat ulang!");
}

// ─── AUTH ──────────────────────────────────────────────────────

function findUser(username, password) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName("Users");
  if (!sheet) return null;
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (r[0] === username && r[1] === password) return r;
  }
  return null;
}

// ─── WEB APP ───────────────────────────────────────────────────

function doGet(e) {
  var action = e.parameter.action;
  var result = { success: false, data: null, error: null };
  try {
    switch (action) {
      case "getFindings": result.data = getFindings(); result.success = true; break;
      case "getOpds": result.data = getOpds(); result.success = true; break;
      case "getDailyLogs": result.data = getDailyLogs(); result.success = true; break;
      case "getEmailLogs": result.data = getEmailLogs(); result.success = true; break;
      case "getSmtpConfig": result.data = getSmtpConfig(); result.success = true; break;
      case "getEmailTemplate": result.data = getEmailTemplate(); result.success = true; break;
      case "login":
        var userRow = findUser(e.parameter.username, e.parameter.password);
        if (userRow) {
          result.data = { username: userRow[0], role: userRow[2], nama: userRow[3] };
          result.success = true;
        } else {
          result.error = "Username atau password salah";
        }
        break;
      default: result.error = "Unknown action: " + action;
    }
  } catch (err) { result.error = err.toString(); }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var result = { success: false, data: null, error: null };
  try {
    var body = JSON.parse(e.postData.contents);
    switch (body.action) {
      case "login":
        var userRow = findUser(body.username, body.password);
        if (userRow) {
          result.data = { username: userRow[0], role: userRow[2], nama: userRow[3] };
          result.success = true;
        } else {
          result.error = "Username atau password salah";
        }
        break;
      case "sendReminders":
        sendDailyReminders();
        result.success = true;
        break;
      case "sendReminderToOpd":
        sendDailyReminders(body.opdKode || body.opdNama);
        result.success = true;
        break;
      case "sendTestEmail":
        sendTestEmail(body.to);
        result.success = true;
        break;
      case "updateEmailTemplate":
        updateEmailTemplate(body.template);
        result.success = true;
        break;
      case "addOpd":
        addOpdSheet(body.opd);
        result.success = true;
        break;
      case "addFinding":
        addFindingSheet(body.finding);
        result.success = true;
        break;
      case "addMultipleFindings":
        addMultipleFindingsSheet(body.findings);
        result.success = true;
        break;
      case "updateSmtpConfig":
        updateSmtpConfig(body.config);
        result.data = getSmtpConfig();
        result.success = true;
        break;
      default: result.error = "Unknown action: " + body.action;
    }
  } catch (err) { result.error = err.toString(); }
  return ContentService.createTextOutput(JSON.stringify(result)).setMimeType(ContentService.MimeType.JSON);
}

// ─── READERS ───────────────────────────────────────────────────

function getFindings() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0]) continue;
    var pegawaiNama = (r[19] || "").toString();
    var pegawaiNip = (r[20] || "").toString();
    var pegawaiJabatan = (r[21] || "").toString();
    result.push({
      id: r[0] || "", noLhp: r[1] || "", tahun: r[2] || 2026,
      jenisTemuan: r[3] || "Temuan Keuangan", kategori: r[3] || "Temuan Keuangan",
      opdId: "", opdNama: r[5] || "", opdEmail: r[6] || "",
      judulTemuan: r[7] || "", detailTemuan: r[8] || "", rekomendasi: r[9] || "",
      nilaiRekomendasiRupiah: Number(r[10]) || 0, nilaiDisetorRupiah: Number(r[11]) || 0,
      tglTemuan: r[13] || "", tglBatasWaktu: r[14] || "",
      statusTindakLanjut: r[15] || "Belum TL",
      statusPengirimanEmail: r[16] || "Pending",
      tglPengirimanTerakhir: r[17] || "",
      isMendesak: (r[18] || "").toString().toUpperCase() === "YA",
      pegawaiList: pegawaiNama
        ? [{ nama: pegawaiNama, nip: pegawaiNip, jabatan: pegawaiJabatan }]
        : [],
      buktiList: [], logEmailList: []
    });
  }
  return result;
}

function getOpds() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_OPD);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0]) continue;
    result.push({ id: "opd-" + r[0], nama: r[1] || "", kode: r[0] || "",
      email: r[2] || "", telepon: r[3] || "", penanggungJawab: r[4] || "",
      nip: r[5] || "", passwordDefault: r[0].toLowerCase() + "2026*",
      totalTemuan: 0, totalSelesai: 0 });
  }
  return result;
}

// Map kode OPD -> email dari Master_OPD (fallback saat EMAIL_OPD di Data_Temuan kosong)
function getOpdEmailMap() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_OPD);
  var map = {};
  if (!sheet) return map;
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (r[0] && r[2]) map[String(r[0]).trim()] = String(r[2]).trim();
  }
  return map;
}

function getDailyLogs() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_LOG_HARIAN);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0]) continue;
    result.push({ id: "VERIF-" + i, tanggal: r[0] || "",
      verifikator: r[1] || "Sistem Otomatis Cron GAS",
      statusLog: r[2] || "Lengkap",
      jumlahEmailTerkirim: Number(r[3]) || 0,
      jumlahEmailGagal: Number(r[4]) || 0,
      catatanHarian: r[5] || "" });
  }
  return result;
}

function getEmailLogs() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_LOG_EMAIL);
  if (!sheet) return [];
  var rows = sheet.getDataRange().getValues();
  var result = [];
  for (var i = 1; i < rows.length; i++) {
    var r = rows[i];
    if (!r[0]) continue;
    result.push({ id: "LOG-" + i, tglKirim: r[0] || "",
      penerimaEmail: r[1] || "", subjek: r[2] || "",
      status: r[3] || "Terkirim", pesanLog: r[4] || "",
      sumberTrigger: r[5] || "Cron Otomatis" });
  }
  return result;
}

function getSmtpConfig() {
  const cfg = readConfig();
  return { useGmailApi: true, smtpHost: "smtp.gmail.com",
    smtpPort: 587, smtpUser: "inspektorat.sigantirugi@gmail.com",
    senderName: CONFIG.SENDER_NAME, enableFailureAlert: true,
    failureAlertRecipient: CONFIG.ADMIN_EMAIL,
    defaultJangkaWaktuHari: Number(cfg.defaultJangkaWaktuHari) || 60,
    cronInterval: cfg.cronInterval || "Setiap Hari (08.00)",
    googleSheetUrl: "https://docs.google.com/spreadsheets/d/" + CONFIG.SPREADSHEET_ID + "/edit",
    appsScriptDeploymentId: "",
    isSheetSynced: true,
    lastSheetSyncTime: Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss") };
}

function readConfig() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_CONFIG);
  const map = {};
  if (!sheet) return map;
  const rows = sheet.getDataRange().getValues();
  for (let i = 1; i < rows.length; i++) {
    if (rows[i][0]) map[rows[i][0]] = rows[i][1];
  }
  return map;
}

function updateSmtpConfig(config) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(CONFIG.SHEET_CONFIG);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_CONFIG);
    sheet.getRange(1, 1, 1, 2).setValues([["KEY", "VALUE"]])
      .setBackground("#b45309").setFontColor("#ffffff").setFontWeight("bold");
  } else {
    const n = sheet.getLastRow();
    if (n > 1) sheet.getRange(2, 1, n - 1, 2).clearContent();
  }
  sheet.appendRow(["defaultJangkaWaktuHari", String(config.defaultJangkaWaktuHari)]);
  sheet.appendRow(["cronInterval", config.cronInterval]);
}

function addOpdSheet(opd) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_OPD);
  if (!sheet) return;
  sheet.appendRow([opd.kode, opd.nama, opd.email, opd.telepon, opd.penanggungJawab, opd.nip]);
}

function findingToRow(f) {
  var peg = (f.pegawaiList && f.pegawaiList.length) ? f.pegawaiList[0] : {};
  var kode = (f.opdId || "").replace(/^opd-/, "");
  return [
    f.id || "", f.noLhp || "", Number(f.tahun) || new Date().getFullYear(),
    f.jenisTemuan || "Temuan Keuangan", kode, f.opdNama || "", f.opdEmail || "",
    f.judulTemuan || "", f.detailTemuan || "", f.rekomendasi || "",
    Number(f.nilaiRekomendasiRupiah) || 0, Number(f.nilaiDisetorRupiah) || 0,
    0, f.tglTemuan || "", f.tglBatasWaktu || "",
    f.statusTindakLanjut || "Belum TL", f.statusPengirimanEmail || "Pending",
    f.tglPengirimanTerakhir || "", f.isMendesak ? "YA" : "TIDAK",
    peg.nama || "", peg.nip || "", peg.jabatan || ""
  ];
}

function addFindingSheet(f) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  if (!sheet) return;
  sheet.appendRow(findingToRow(f));
}

function addMultipleFindingsSheet(findings) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  if (!sheet) return;
  if (!findings || findings.length === 0) return;
  var rows = findings.map(findingToRow);
  var startRow = sheet.getLastRow() + 1;
  sheet.getRange(startRow, 1, rows.length, rows[0].length).setValues(rows);
}

/**
 * Trigger Otomatis Harian (Cron Job)
 */
function sendDailyReminders(opdFilter) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheetTemuan = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  const sheetLog = ss.getSheetByName(CONFIG.SHEET_LOG_EMAIL);
  const emailByKode = getOpdEmailMap();

  if (!sheetTemuan) return;
  
  const data = sheetTemuan.getDataRange().getValues();
  let successCount = 0;
  let failCount = 0;
  const todayStr = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss");
  const template = getEmailTemplate();

  // Kelompokkan temuan per OPD (satu email berisi seluruh temuan OPD tsb)
  const groups = {}; // key: opdEmail
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row[15] === "Sesuai") continue; // yang belum tuntas saja
    const opdKode = (row[4] || "").toString().trim();
    // EMAIL_OPD sering kosong di Data_Temuan — fallback ke Master_OPD
    const opdEmail = (row[6] || "").toString().trim() || emailByKode[opdKode] || "";
    if (!opdEmail) continue;
    if (opdFilter && opdFilter !== opdKode) continue; // mode manual: hanya OPD target
    if (!groups[opdEmail]) {
      groups[opdEmail] = { opdNama: row[5] || "OPD", items: [] };
    }
    groups[opdEmail].items.push({
      noLhp: row[1] || "",
      jenisTemuan: row[3] || "Temuan Keuangan",
      judul: row[7] || "",
      detail: row[8] || "",
      rekomendasi: row[9] || "",
      sisaKerugian: Number(row[12]) || 0,
      nilaiTemuan: Number(row[10]) || 0,
      tglBatas: row[14] ? new Date(row[14]) : null,
      statusTL: row[15] || "Belum TL",
      atasNama: row[19] || ""
    });
  }

  Object.keys(groups).forEach(opdEmail => {
    const g = groups[opdEmail];
    const vars = {
      OPD_NAMA: g.opdNama,
      DAFTAR_TEMUAN: buildTemuanTable(g.items)
    };
    const rendered = renderTemplate(template, vars);

    try {
      GmailApp.sendEmail(opdEmail, rendered.subjek, "Mohon gunakan tampilan HTML.", { htmlBody: rendered.bodyHtml, name: CONFIG.SENDER_NAME });
      successCount++;
      sheetLog.appendRow([todayStr, opdEmail, rendered.subjek, "Terkirim", "Berhasil dikirim via GAS GmailApp", "Cron Otomatis"]);
    } catch (err) {
      failCount++;
      sheetLog.appendRow([todayStr, opdEmail, rendered.subjek, "Gagal", err.toString(), "Cron Otomatis"]);
    }
  });
}

// ─── EMAIL TEMPLATE (Admin Configurable, Teks Biasa) ───────────

function getEmailTemplate() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheet = ss.getSheetByName(CONFIG.SHEET_TEMPLATE);
  if (!sheet) return DEFAULT_TEMPLATE;
  const rows = sheet.getDataRange().getValues();
  if (rows.length < 2 || !rows[1][0]) return DEFAULT_TEMPLATE;
  return {
    subjek: rows[1][0] || DEFAULT_TEMPLATE.subjek,
    body: rows[1][1] || DEFAULT_TEMPLATE.body
  };
}

function updateEmailTemplate(template) {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  let sheet = ss.getSheetByName(CONFIG.SHEET_TEMPLATE);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_TEMPLATE);
    sheet.getRange(1, 1, 1, 2).setValues([["SUBJEK", "ISI_EMAIL"]])
      .setBackground("#0369a1").setFontColor("#ffffff").setFontWeight("bold");
  }
  sheet.getRange(2, 1, 1, 2).setValues([[template.subjek, template.body]]);
  return true;
}

function renderTemplate(template, vars) {
  let subjek = template.subjek;
  Object.keys(vars).forEach(key => {
    const re = new RegExp("@" + key + "(?![A-Za-z0-9_])", "g");
    subjek = subjek.replace(re, vars[key]);
  });
  const bodyHtml = plainTextToHtml(template.body, vars);
  return { subjek, bodyHtml };
}

// Ubah teks biasa menjadi HTML sederhana. @DAFTAR_TEMUAN diganti tabel temuan.
function plainTextToHtml(text, vars) {
  const esc = s => String(s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  const lines = String(text).split("\n").map(l => esc(l));
  const body = lines
    .map(l => l.replace(/@OPD_NAMA(?![A-Za-z0-9_])/g, esc(vars.OPD_NAMA)))
    .map(l => (l.trim() === "@DAFTAR_TEMUAN" ? vars.DAFTAR_TEMUAN : l))
    .map(l => l === "" ? "<br/>" : l)
    .map(l => l.startsWith("<table") ? l : `<p>${l}</p>`)
    .join("");
  return `<div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; max-width: 640px; font-size: 14px; line-height: 1.6;">${body}</div>`;
}

function toInitials(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  if (!words.length) return "-";
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return words.map(w => w[0]).join("").toUpperCase().slice(0, 3);
}

function buildTemuanTable(items) {
  const rows = items.map((it, idx) => `
    <tr style="background: ${idx % 2 === 0 ? '#ffffff' : '#f8fafc'};">
      <td style="padding:8px 10px;border:1px solid #e2e8f0;font-weight:bold;">${it.noLhp}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;">${it.jenisTemuan}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;">${toInitials(it.atasNama)}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;">${it.judul}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;">${it.detail || '-'}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;">${it.rekomendasi}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;text-align:right;">${it.nilaiTemuan ? 'Rp ' + Number(it.nilaiTemuan).toLocaleString('id-ID') : '-'}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;text-align:right;">${it.sisaKerugian ? 'Rp ' + Number(it.sisaKerugian).toLocaleString('id-ID') : '-'}</td>
      <td style="padding:8px 10px;border:1px solid #e2e8f0;">${it.tglBatas ? Utilities.formatDate(it.tglBatas, "GMT+7", "dd MMM yyyy") : '-'}</td>
    </tr>`).join("");
  return `
    <table style="width:100%;border-collapse:collapse;font-size:12px;color:#1e293b;margin:8px 0;">
      <tr style="background:#1e3a8a;color:#fff;">
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">NO LHP</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">JENIS</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">ATAS NAMA</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">JUDUL TEMUAN</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">DETAIL</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">REKOMENDASI</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:right;">NILAI TEMUAN</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:right;">SISA KERUGIAN</th>
        <th style="padding:8px 10px;border:1px solid #1e3a8a;text-align:left;">BATAS WAKTU</th>
      </tr>
      ${rows}
    </table>`;
}

function sendTestEmail(to) {
  const tpl = getEmailTemplate();
  const items = getFindings().filter(f => f.statusTindakLanjut !== "Sesuai").slice(0, 3).map(f => ({
    noLhp: f.noLhp, jenisTemuan: f.jenisTemuan, judul: f.judulTemuan,
    rekomendasi: f.rekomendasi, sisaKerugian: f.nilaiRekomendasiRupiah || 0,
    nilaiTemuan: f.nilaiRekomendasiRupiah || 0,
    tglBatas: f.tglBatasWaktu ? new Date(f.tglBatasWaktu) : null,
    statusTL: f.statusTindakLanjut,
    atasNama: (f.pegawaiList && f.pegawaiList[0] && f.pegawaiList[0].nama) || ""
  }));
  const vars = {
    OPD_NAMA: "Dinas Contoh (Uji Template)",
    DAFTAR_TEMUAN: items.length ? buildTemuanTable(items) : '<p>Belum ada temuan yang perlu ditindaklanjuti.</p>'
  };
  const rendered = renderTemplate(tpl, vars);
  GmailApp.sendEmail(to, rendered.subjek, "Mohon gunakan tampilan HTML.", { htmlBody: rendered.bodyHtml, name: CONFIG.SENDER_NAME });
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheetLog = ss.getSheetByName(CONFIG.SHEET_LOG_EMAIL);
  if (sheetLog) {
    sheetLog.appendRow([
      Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss"),
      to, rendered.subjek, "Terkirim", "Email uji template dikirim via GAS GmailApp", "Test Template"
    ]);
  }
  return true;
}
