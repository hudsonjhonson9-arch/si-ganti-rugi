# Pengaturan Jangka Waktu Implementation Plan

> **For agentic workers:** Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add admin settings (default follow-up deadline + reminder interval) persisted to Google Sheet via GAS.

**Architecture:** Frontend `SettingsModal` writes to GAS `updateSmtpConfig` (sheet `Config`). `DataImportModal` auto-calculates `tglBatasWaktu = tglTemuan + defaultJangkaWaktuHari` but stays editable per finding.

**Tech Stack:** React 19 + TS + Vite, Google Apps Script (code.gs), Tailwind.

## Global Constraints
- Copy/labels in Indonesian.
- No new npm deps.
- `cronInterval` stays within the existing union type in `types.ts`.
- `npm run lint` (`tsc --noEmit`) must pass.

---

### Task 1: Types + defaults
- Modify `src/types.ts:80-93` (SmtpConfig): add `defaultJangkaWaktuHari: number;`
- Modify `src/mockData.ts:3-16`: add `defaultJangkaWaktuHari: 60,`
- Commit.

### Task 2: GAS backend (code.gs)
- `CONFIG`: add `SHEET_CONFIG: "Config",`
- `setupSpreadsheetDatabase()`: add Config sheet setup (KEY|VALUE, rows `defaultJangkaWaktuHari=60`, `cronInterval=Setiap Hari (08.00)`).
- `getSmtpConfig()`: read from sheet Config w/ fallback defaults; include `defaultJangkaWaktuHari`.
- `doPost`: add case `updateSmtpConfig` → write key/value rows to Config sheet.
- Mirror in `APPS_SCRIPT_CODE_TEMPLATE` in `src/mockData.ts`.
- Commit.

### Task 3: gasApi
- Modify `src/utils/gasApi.ts`: add `syncUpdateSmtpConfig(config)` POST `updateSmtpConfig`.
- Commit.

### Task 4: SettingsModal component
- Create `src/components/SettingsModal.tsx`: modal w/ number input (`defaultJangkaWaktuHari`) + select (`cronInterval` from enum), Simpan/Batal buttons, calls `onSave(config)`.
- Commit.

### Task 5: Navbar gear button
- Modify `src/components/Navbar.tsx`: add `onOpenSettings` prop + gear icon button (admin only).
- Commit.

### Task 6: App wiring
- Modify `src/App.tsx`: `isSettingsModalOpen` state, render `<SettingsModal>`, pass `defaultJangkaWaktuHari` to `DataImportModal`, pass `onOpenSettings` to Navbar. Save handler calls `syncUpdateSmtpConfig` + toast.
- Commit.

### Task 7: DataImportModal auto-deadline
- Modify `src/components/DataImportModal.tsx`: prop `defaultJangkaWaktuHari`, helper `hitungBatasWaktu(tgl, jangka)`, prefill `tglBatasWaktu` on open + when `tglTemuan` changes, fallback for Excel rows missing `Batas Waktu`.
- Commit.

### Task 8: Verify
- Run `npm run lint` (`tsc --noEmit`) — must pass.
- Run `npm run build` — must succeed.
