# SiGantiRugi — Pengaturan Jangka Waktu (Default Batas Waktu TL + Interval Pengingat)

## Summary

Tambah menu pengaturan (khusus admin) untuk mengatur **jangka waktu tindak lanjut temuan** dan **interval pengingat otomatis**. Konfigurasi disimpan di Google Sheet lewat GAS dan dipakai di seluruh frontend.

## Fitur

1. **Default jangka waktu TL** — satu nilai global `defaultJangkaWaktuHari` (mis. 60). Saat tambah temuan manual maupun impor, `tglBatasWaktu` otomatis = `tglTemuan + jangka`, tetapi tetap bisa diedit per temuan.
2. **Interval pengingat** — dropdown `cronInterval` yang bisa dipilih (enum yang sudah ada), menggantikan nilai yang tadinya terkunci.

## Penyimpanan

Sheet baru **`Config`** di spreadsheet GAS (kolom: `KEY | VALUE`). Saat load, `getSmtpConfig()` membaca dari sheet (fallback ke default). Saat simpan, `doPost` action `updateSmtpConfig` menulis key-value ke sheet.

## Perubahan

### 1. `src/types.ts`
- `SmtpConfig`: tambah field `defaultJangkaWaktuHari: number`.

### 2. `src/mockData.ts`
- `DEFAULT_SMTP_CONFIG`: tambah `defaultJangkaWaktuHari: 60`.
- Update `APPS_SCRIPT_CODE_TEMPLATE` agar sinkron dengan `code.gs` (Config sheet + action `updateSmtpConfig`).

### 3. `code.gs`
- `CONFIG`: tambah `SHEET_CONFIG: "Config"`.
- `setupSpreadsheetDatabase()`: tambah bagian setup sheet `Config` berisi `defaultJangkaWaktuHari=60` dan `cronInterval=Setiap Hari (08.00)`.
- `getSmtpConfig()`: baca dari sheet `Config`, fallback default jika kosong; tambah `defaultJangkaWaktuHari`.
- `doPost`: tambah case `updateSmtpConfig` → tulis config ke sheet `Config`.

### 4. `src/utils/gasApi.ts`
- Tambah `syncUpdateSmtpConfig(config: SmtpConfig): Promise<boolean>` → POST `updateSmtpConfig`.

### 5. `src/components/SettingsModal.tsx` (baru)
- Modal dengan dua kontrol:
  - `defaultJangkaWaktuHari` — input angka (hari).
  - `cronInterval` — dropdown dari enum yang ada.
- Tombol **Simpan** → panggil `syncUpdateSmtpConfig`, update state di App, tampilkan toast.
- Tombol **Batal** → tutup tanpa menyimpan.

### 6. `src/components/Navbar.tsx`
- Tambah tombol ikon **gear** (hanya jika `userRole === 'admin'`) di panel kanan → `onOpenSettings()`.

### 7. `src/App.tsx`
- State `isSettingsModalOpen`.
- Pass `smtpConfig` + `setSmtpConfig` + `onSave` ke `SettingsModal`.
- Pass `defaultJangkaWaktuHari` ke `DataImportModal`.
- Render `<SettingsModal>`.

### 8. `src/components/DataImportModal.tsx`
- Prop baru `defaultJangkaWaktuHari: number`.
- Helper `hitungBatasWaktu(tglTemuan, jangka)` = `tglTemuan + jangka hari` (format `YYYY-MM-DD`).
- Input manual: saat `tglTemuan` berubah atau modal dibuka, `tglBatasWaktu` default = hitungBatasWaktu(tglTemuan, defaultJangkaWaktuHari) — tetap bisa diedit user.
- Impor Excel: jika baris tidak punya kolom `Batas Waktu`, isi dengan `hitungBatasWaktu(tglTemuan, defaultJangkaWaktuHari)`.

## Di luar scope

- Tidak mengubah logika cron `sendDailyReminders()` di GAS (masih kirim semua temuan belum "Sesuai").
- Tidak menambahkan threshold "mendesak" yang customizable (tetap hardcoded `< 14 hari`).
- Tidak ada validasi batas maksimum jangka waktu.

## Deployment

- Frontend: Vite build → Vercel (tidak berubah).
- `code.gs`: copy ke Apps Script project, jalankan `setupSpreadsheetDatabase()` sekali agar sheet `Config` dibuat.
- Tidak perlu env baru.
