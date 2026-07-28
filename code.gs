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
  ADMIN_EMAIL: "admin.inspektorat@kab.go.id",
  SENDER_NAME: "SiGantiRugi - Pengingat Kerugian Daerah"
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
    "STATUS_TINDAK_LANJUT", "STATUS_EMAIL", "TGL_EMAIL_TERAKHIR", "MENDESAK"
  ];
  sheetTemuan.getRange(1, 1, 1, headersTemuan.length)
    .setValues([headersTemuan])
    .setBackground("#1e3a8a")
    .setFontColor("#ffffff")
    .setFontWeight("bold");

  const sampleTemuan = [
    ["FIND-001", "LHP/01/INSP/2026", 2026, "Temuan Keuangan", "DPUPR", "Dinas Pekerjaan Umum dan Penataan Ruang (PUPR)", "dinaspupr.kab@gmail.com", "Kelebihan Pembayaran Pekerjaan Preservasi Jalan Paket 3", "Kekurangan volume pekerjaan aspal pada Sta 02+400", "Menyetor kelebihan pembayaran ke Kas Daerah", 145500000, 100000000, 45500000, "2026-02-10", "2026-08-05", "Proses TL", "Terkirim", "2026-07-27 08:00:12", "YA"],
    ["FIND-002", "LHP/02/INSP/2026", 2026, "Temuan Keuangan", "DINKES", "Dinas Kesehatan", "dinkes.kabupaten@gmail.com", "Keterlambatan Penyerahan Alkes", "Terlambat 18 hari pengadaan unit alkes", "Setor denda keterlambatan Rp 38.200.000 ke Kasda", 38200000, 38200000, 0, "2026-03-01", "2026-07-15", "Sesuai", "Terkirim", "2026-07-16 08:00:00", "TIDAK"],
    ["FIND-003", "LHP/03/INSP/2026", 2026, "Temuan Keuangan", "DISDIK", "Dinas Pendidikan dan Kebudayaan", "disdikbud.kab@gmail.com", "Pemborosan Sewa Gedung Pelatihan", "Harga sewa gedung melebihi SSH daerah", "Memperhitung selisih harga sewa Rp 25.000.000", 25000000, 0, 25000000, "2026-04-12", "2026-07-30", "Belum TL", "Gagal", "2026-07-27 08:00:15", "YA"],
    ["FIND-004", "LHP/04/INSP/2026", 2026, "Temuan Administratif", "BPKAD", "Badan Pengelola Keuangan dan Aset Daerah", "bpkad.keuangan@gmail.com", "Pencatatan Aset Tetap Tidak Sesuai KIB", "15 unit komputer operasional belum masuk KIB B", "Inventarisasi ulang dan perbarui SIMDA Aset", 0, 0, 0, "2026-05-20", "2026-08-20", "Proses TL", "Terkirim", "2026-07-27 08:00:20", "TIDAK"],
    ["FIND-005", "LHP/05/INSP/2026", 2026, "Temuan Administratif", "DISHUB", "Dinas Perhubungan", "dishub.pengawasan@gmail.com", "Kelengkapan LPJ Operasional Kendaraan", "Kuitansi belum dibubuhi stempel sah", "Melengkapi stempel dan pengesahan LPJ T1", 0, 0, 0, "2026-06-02", "2026-08-10", "Sesuai", "Terkirim", "2026-07-25 10:15:00", "TIDAK"]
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
    ["inspektoratsumbabarat", "admin123", "admin", "Inspektorat Sumatera Barat"]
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
      case "addOpd":
        addOpdSheet(body.opd);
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
  return { useGmailApi: true, smtpHost: "smtp.gmail.com",
    smtpPort: 587, smtpUser: "inspektorat.sigantirugi@gmail.com",
    senderName: CONFIG.SENDER_NAME, enableFailureAlert: true,
    failureAlertRecipient: CONFIG.ADMIN_EMAIL,
    cronInterval: "Setiap Hari (08.00)",
    lastSheetSyncTime: Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss") };
}

function addOpdSheet(opd) {
  var ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  var sheet = ss.getSheetByName(CONFIG.SHEET_OPD);
  if (!sheet) return;
  sheet.appendRow([opd.kode, opd.nama, opd.email, opd.telepon, opd.penanggungJawab, opd.nip]);
}

/**
 * Trigger Otomatis Harian (Cron Job)
 */
function sendDailyReminders() {
  const ss = SpreadsheetApp.openById(CONFIG.SPREADSHEET_ID);
  const sheetTemuan = ss.getSheetByName(CONFIG.SHEET_TEMUAN);
  const sheetLog = ss.getSheetByName(CONFIG.SHEET_LOG_EMAIL);
  
  if (!sheetTemuan) return;
  
  const data = sheetTemuan.getDataRange().getValues();
  let successCount = 0;
  let failCount = 0;
  const todayStr = Utilities.formatDate(new Date(), "GMT+7", "yyyy-MM-dd HH:mm:ss");
  
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    const noLhp = row[1];
    const jenisTemuan = row[3];
    const opdNama = row[5];
    const opdEmail = row[6];
    const judul = row[7];
    const rekomendasi = row[9];
    const sisaKerugian = row[12];
    const statusTL = row[15];
    const tglBatas = new Date(row[14]);
    
    if (statusTL !== "Sesuai" && opdEmail) {
      const subject = `[SiGantiRugi] Pengingat Otomatis (${jenisTemuan}): Batas Waktu ${noLhp}`;
      const bodyHtml = `
        <div style="font-family: Arial, sans-serif; padding: 20px; color: #1e293b; max-width: 600px;">
          <h2 style="color: #0f172a; border-bottom: 2px solid #2563eb; padding-bottom: 10px;">
            Pemberitahuan Tindak Lanjut ${jenisTemuan}
          </h2>
          <p>Yth. Pimpinan <strong>${opdNama}</strong>,</p>
          <p>Melalui sistem SiGantiRugi, kami mengingatkan kewajiban tindak lanjut sebagai berikut:</p>
          <table style="width: 100%; border-collapse: collapse; margin: 15px 0; font-size: 14px;">
            <tr><td style="padding: 8px; font-weight: bold; width: 35%;">No LHP:</td><td style="padding: 8px;">${noLhp}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Jenis Temuan:</td><td style="padding: 8px;">${jenisTemuan}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Judul Temuan:</td><td style="padding: 8px;">${judul}</td></tr>
            <tr><td style="padding: 8px; font-weight: bold;">Rekomendasi:</td><td style="padding: 8px;">${rekomendasi}</td></tr>
            ${jenisTemuan === 'Temuan Keuangan' ? `<tr><td style="padding: 8px; font-weight: bold; color: #b91c1c;">Sisa Kerugian:</td><td style="padding: 8px; font-weight: bold; color: #b91c1c;">Rp ${Number(sisaKerugian).toLocaleString('id-ID')}</td></tr>` : ''}
            <tr><td style="padding: 8px; font-weight: bold;">Batas Waktu:</td><td style="padding: 8px;">${Utilities.formatDate(tglBatas, "GMT+7", "dd MMMM yyyy")}</td></tr>
          </table>
          <p>Mohon segera mengunggah bukti penyetoran / tindak lanjut melalui portal SiGantiRugi.</p>
        </div>
      `;
      
      try {
        GmailApp.sendEmail(opdEmail, subject, "Mohon gunakan tampilan HTML.", { htmlBody: bodyHtml, name: CONFIG.SENDER_NAME });
        successCount++;
        sheetLog.appendRow([todayStr, opdEmail, subject, "Terkirim", "Berhasil dikirim via GAS GmailApp", "Cron Otomatis"]);
      } catch (err) {
        failCount++;
        sheetLog.appendRow([todayStr, opdEmail, subject, "Gagal", err.toString(), "Cron Otomatis"]);
      }
    }
  }
}
