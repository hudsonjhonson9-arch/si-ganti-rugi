import { SmtpConfig } from './types';

export const DEFAULT_SMTP_CONFIG: SmtpConfig = {
  useGmailApi: true,
  smtpHost: 'smtp.gmail.com',
  smtpPort: 587,
  smtpUser: 'inspektorat.sigantirugi@gmail.com',
  senderName: 'SiGantiRugi - Inspektorat Daerah',
  enableFailureAlert: true,
  failureAlertRecipient: 'admin.inspektorat@kab.go.id',
  defaultJangkaWaktuHari: 60,
  cronInterval: 'Setiap Hari (08.00)',
  googleSheetUrl: 'https://docs.google.com/spreadsheets/d/164l3E3jhYQI-2Q-CukpSLO2_y1LlakVGmF65HcRuH8A/edit?gid=0#gid=0',
  appsScriptDeploymentId: 'AKfycbypUewDB1MJw0QXT1bIcaq2f2bFX08Ardx2i8uCGSk4c6AxouOr92BTtLwkNlvtBTSXRA',
  isSheetSynced: true,
  lastSheetSyncTime: '2026-07-27 08:00:00'
};

export const DEPLOYMENT_URL = 'https://script.google.com/macros/s/AKfycbypUewDB1MJw0QXT1bIcaq2f2bFX08Ardx2i8uCGSk4c6AxouOr92BTtLwkNlvtBTSXRA/exec';

export const APPS_SCRIPT_CODE_TEMPLATE = `/**
 * SiGantiRugi - Google Apps Script (GAS) Automation & Database Setup System
 * Target Spreadsheet: https://docs.google.com/spreadsheets/d/164l3E3jhYQI-2Q-CukpSLO2_y1LlakVGmF65HcRuH8A/edit
 */

// ─── WEB APP ENTRY POINTS ───────────────────────────────────────

function doGet(e) {
  var action = e.parameter.action;
  var result = { success: false, data: null, error: null };

  try {
    switch (action) {
      case "getFindings":
        result.data = getFindings();
        result.success = true;
        break;
      case "getOpds":
        result.data = getOpds();
        result.success = true;
        break;
      case "getDailyLogs":
        result.data = getDailyLogs();
        result.success = true;
        break;
      case "getEmailLogs":
        result.data = getEmailLogs();
        result.success = true;
        break;
      case "getSmtpConfig":
        result.data = getSmtpConfig();
        result.success = true;
        break;
      default:
        result.error = "Unknown action: " + action;
    }
  } catch (err) {
    result.error = err.toString();
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

function doPost(e) {
  var result = { success: false, data: null, error: null };

  try {
    var body = JSON.parse(e.postData.contents);
    var action = body.action;

    switch (action) {
      case "sendReminders":
        result.data = sendDailyRemindersWeb();
        result.success = true;
        break;
      case "addFinding":
        result.data = addFinding(body.finding);
        result.success = true;
        break;
      case "updateSmtpConfig":
        updateSmtpConfig(body.config);
        result.data = getSmtpConfig();
        result.success = true;
        break;
      case "addMultipleFindings":
        result.data = addMultipleFindings(body.findings);
        result.success = true;
        break;
      case "syncSheet":
        result.data = { syncedAt: new Date().toISOString() };
        result.success = true;
        break;
      case "login":
        var userRow = findUser(body.username, body.password);
        if (userRow) {
          result.data = { username: userRow[0], role: userRow[2], nama: userRow[3] };
          result.success = true;
        } else {
          result.success = false;
          result.error = "Username atau password salah";
        }
        break;
      default:
        result.error = "Unknown action: " + action;
    }
  } catch (err) {
    result.error = err.toString();
  }

  return ContentService
    .createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON);
}

// ─── READERS ────────────────────────────────────────────────────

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
      id: r[0] || "",
      noLhp: r[1] || "",
      tahun: r[2] || 2026,
      jenisTemuan: r[3] || "Temuan Keuangan",
      kategori: r[3] || "Temuan Keuangan",
      opdId: "",
      opdNama: r[5] || "",
      opdEmail: r[6] || "",
      judulTemuan: r[7] || "",
      detailTemuan: r[8] || "",
      rekomendasi: r[9] || "",
      nilaiRekomendasiRupiah: Number(r[10]) || 0,
      nilaiDisetorRupiah: Number(r[11]) || 0,
      tglTemuan: r[13] || "",
      tglBatasWaktu: r[14] || "",
      statusTindakLanjut: r[15] || "Belum TL",
      statusPengirimanEmail: r[16] || "Pending",
      tglPengirimanTerakhir: r[17] || "",
      isMendesak: (r[18] || "").toString().toUpperCase() === "YA",
      pegawaiList: pegawaiNama
        ? [{ nama: pegawaiNama, nip: pegawaiNip, jabatan: pegawaiJabatan }]
        : [],
      buktiList: [],
      logEmailList: []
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
    result.push({
      id: "opd-" + r[0],
      nama: r[1] || "",
      kode: r[0] || "",
      email: r[2] || "",
      telepon: r[3] || "",
      penanggungJawab: r[4] || "",
      nip: r[5] || "",
      passwordDefault: r[0].toLowerCase() + "2026*",
      totalTemuan: 0,
      totalSelesai: 0
    });
  }
  return result;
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
    result.push({
      id: "VERIF-" + i,
      tanggal: r[0] || "",
      verifikator: r[1] || "Sistem Otomatis Cron GAS",
      statusLog: r[2] || "Lengkap",
      jumlahEmailTerkirim: Number(r[3]) || 0,
      jumlahEmailGagal: Number(r[4]) || 0,
      catatanHarian: r[5] || ""
    });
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
    result.push({
      id: "LOG-" + i,
      tglKirim: r[0] || "",
      penerimaEmail: r[1] || "",
      subjek: r[2] || "",
      status: r[3] || "Terkirim",
      pesanLog: r[4] || "",
      sumberTrigger: r[5] || "Cron Otomatis"
    });
  }
  return result;
}

function getSmtpConfig() {
  var cfg = readConfig();
  return {
    useGmailApi: true,
    smtpHost: "smtp.gmail.com",
    smtpPort: 587,
    smtpUser: "inspektorat.sigantirugi@gmail.com",
    senderName: CONFIG.SENDER_NAME,
    enableFailureAlert: true,
    failureAlertRecipient: CONFIG.ADMIN_EMAIL,
    defaultJangkaWaktuHari: Number(cfg.defaultJangkaWaktuHari) || 60,
    cronInterval: cfg.cronInterval || "Setiap Hari (08.00)",
    googleSheetUrl: "https://docs.google.com/spreadsheets/d/" + CONFIG.SPREADSHEET_ID + "/edit",
    appsScriptDeploymentId: "",
    isSheetSynced: true,
    lastSheetSyncTime: Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss")
  };
}

function readConfig() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_CONFIG);
  var map = {};
  if (!sheet) return map;
  var rows = sheet.getDataRange().getValues();
  for (var i = 1; i < rows.length; i++) {
    if (rows[i][0]) map[rows[i][0]] = rows[i][1];
  }
  return map;
}

function updateSmtpConfig(config) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_CONFIG);
  if (!sheet) {
    sheet = ss.insertSheet(CONFIG.SHEET_CONFIG);
    sheet.getRange(1, 1, 1, 2).setValues([["KEY", "VALUE"]])
      .setBackground("#b45309").setFontColor("#ffffff").setFontWeight("bold");
  } else {
    var n = sheet.getLastRow();
    if (n > 1) sheet.getRange(2, 1, n - 1, 2).clearContent();
  }
  sheet.appendRow(["defaultJangkaWaktuHari", String(config.defaultJangkaWaktuHari)]);
  sheet.appendRow(["cronInterval", config.cronInterval]);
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

// ─── WRITERS ────────────────────────────────────────────────────

function addFinding(finding) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  if (!sheet) throw new Error("Sheet Data_Temuan tidak ditemukan");
  var p = (finding.pegawaiList && finding.pegawaiList.length > 0) ? finding.pegawaiList[0] : null;
  sheet.appendRow([
    finding.id, finding.noLhp, finding.tahun, finding.jenisTemuan, "",
    finding.opdNama, finding.opdEmail, finding.judulTemuan, finding.detailTemuan,
    finding.rekomendasi, finding.nilaiRekomendasiRupiah, finding.nilaiDisetorRupiah,
    Math.max(0, finding.nilaiRekomendasiRupiah - finding.nilaiDisetorRupiah),
    finding.tglTemuan, finding.tglBatasWaktu, finding.statusTindakLanjut,
    "Pending", "", "TIDAK",
    p ? p.nama : "", p ? p.nip : "", p ? p.jabatan : ""
  ]);
  return { added: finding.id };
}

function addMultipleFindings(findings) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  if (!sheet) throw new Error("Sheet Data_Temuan tidak ditemukan");
  findings.forEach(function(f) {
    var p = (f.pegawaiList && f.pegawaiList.length > 0) ? f.pegawaiList[0] : null;
    sheet.appendRow([
      f.id, f.noLhp, f.tahun, f.jenisTemuan, "",
      f.opdNama, f.opdEmail, f.judulTemuan, f.detailTemuan,
      f.rekomendasi, f.nilaiRekomendasiRupiah, f.nilaiDisetorRupiah,
      Math.max(0, f.nilaiRekomendasiRupiah - f.nilaiDisetorRupiah),
      f.tglTemuan, f.tglBatasWaktu, f.statusTindakLanjut,
      "Pending", "", "TIDAK",
      p ? p.nama : "", p ? p.nip : "", p ? p.jabatan : ""
    ]);
  });
  return { added: findings.length };
}

/**
 * 🛠️ OTOMATISASI BUAT & RESET KOLOM DATABASE SPREADSHEET
 * Jalankan fungsi setupSpreadsheetDatabase() di Apps Script Editor untuk mereset database.
 */

function sendDailyRemindersWeb() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheetTemuan = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  var sheetLog = ss.getSheetByName(CONFIG.SHEET_LOG_EMAIL);
  if (!sheetTemuan) return { success: 0, fail: 0 };
  var data = sheetTemuan.getDataRange().getValues();
  var successCount = 0, failCount = 0;
  var todayStr = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss");
  for (var i = 1; i < data.length; i++) {
    var r = data[i];
    if ((r[15] || "") !== "Sesuai" && r[6]) {
      try {
        GmailApp.sendEmail(r[6], "[SiGantiRugi] Pengingat Otomatis: " + (r[1] || ""), "Mohon buka HTML.", {
          htmlBody: "<p>Yth. " + (r[5] || "") + "</p><p>Pengingat tindak lanjut LHP " + (r[1] || "") + "</p>",
          name: CONFIG.SENDER_NAME
        });
        successCount++;
        sheetLog.appendRow([todayStr, r[6], "[SiGantiRugi] Pengingat Otomatis: " + (r[1] || ""), "Terkirim", "Berhasil dikirim via GAS", "Cron Otomatis"]);
      } catch (err) {
        failCount++;
        sheetLog.appendRow([todayStr, r[6], "[SiGantiRugi] Pengingat Otomatis: " + (r[1] || ""), "Gagal", err.toString(), "Cron Otomatis"]);
      }
    }
  }
  return { success: successCount, fail: failCount };
}

// Gunakan sendDailyRemindersWeb() via doPost action "sendReminders"
// Untuk cron otomatis, buat trigger waktu di Apps Script: Edit > Triggers > add sendDailyRemindersWeb()

function setupSpreadsheetDatabase() {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
var sheets = ["Data_Temuan", "Daftar_OPD", "Log_Email", "Log_Verifikasi_Harian", "Users"];
  var headers = [
    ["ID","NO_LHP","TAHUN","JENIS_TEMUAN","KATEGORI","OPD_NAMA","OPD_EMAIL","JUDUL_TEMUAN","DETAIL_TEMUAN","REKOMENDASI","NILAI_REKOMENDASI","NILAI_DISETOR","SISA_KERUGIAN","TGL_TEMUAN","TGL_BATAS_WAKTU","STATUS_TL","STATUS_EMAIL","TGL_KIRIM_TERAKHIR","IS_MENDESAK","NAMA_PEGAWAI","NIP_PEGAWAI","JABATAN_PEGAWAI"],
    ["KODE_OPD","NAMA_OPD","EMAIL","TELEPON","PENANGGUNG_JAWAB","NIP"],
    ["TGL_KIRIM","PENERIMA","SUBJEK","STATUS","PESAN_LOG","SUMBER_TRIGGER"],
    ["TANGGAL","VERIFIKATOR","STATUS_LOG","EMAIL_TERKIRIM","EMAIL_GAGAL","CATATAN_HARIAN"],
    ["USERNAME","PASSWORD","ROLE","NAMA"]
  ];
  for (var i = 0; i < sheets.length; i++) {
    var s = ss.getSheetByName(sheets[i]);
    if (!s) { s = ss.insertSheet(sheets[i]); } else { s.clear(); }
    s.getRange(1, 1, 1, headers[i].length).setValues([headers[i]])
      .setBackground(i === 4 ? "#7c3aed" : "#1e40af")
      .setFontColor("#ffffff").setFontWeight("bold");
  }
  ss.getRange("Users!A2:D2").setValues([
    ["inspektoratsumbabarat", "admin123", "admin", "Inspektorat Sumba Barat"]
  ]);
  var cfgSheet = ss.getSheetByName("Config");
  if (!cfgSheet) { cfgSheet = ss.insertSheet("Config"); } else { cfgSheet.clear(); }
  cfgSheet.getRange(1, 1, 1, 2).setValues([["KEY", "VALUE"]])
    .setBackground("#b45309").setFontColor("#ffffff").setFontWeight("bold");
  cfgSheet.getRange(2, 1, 2, 2).setValues([
    ["defaultJangkaWaktuHari", "60"],
    ["cronInterval", "Setiap Hari (08.00)"]
  ]);
  Logger.log("Database setup complete: " + sheets.length + " sheets.");
}
`;
