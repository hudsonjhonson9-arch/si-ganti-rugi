# GAS Login & Mock Data Removal — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Replace mock data with live GAS API, add GAS-based login page, remove role-switching UI, prepare admin account.

**Architecture:** Login page sends credentials to GAS web app doPost; on success, main dashboard loads all data from GAS sheets. Mock data constants removed — empty arrays as fallback.

**Tech Stack:** React 19, TypeScript, Google Apps Script, Vite

## Global Constraints

- No new npm dependencies
- GAS handles ALL auth — no env vars needed for login
- Admin account `inspektoratsumbabarat` seeded via `setupSpreadsheetDatabase()` in GAS
- All INITIAL_* mock data constants removed; empty array fallback on fetch failure
- Role switcher (admin/opd/pimpinan tabs) removed from Navbar entirely
- LoginPage must work without any data loaded first

---

### Task 1: Update GAS Template with Users Sheet + Login Action

**Files:**
- Modify: `src/mockData.ts:368-635` (APPS_SCRIPT_CODE_TEMPLATE content)

**Interfaces:**
- Produces: `APPS_SCRIPT_CODE_TEMPLATE` with `doPost` case `"login"` and `setupSpreadsheetDatabase` section for sheet `Users`

- [ ] **Step 1: Add Users sheet to `setupSpreadsheetDatabase` section**

In the GAS template (inside the template literal string), add a Users sheet block after the Log_Verifikasi_Harian section:

```javascript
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
```

- [ ] **Step 2: Add `login` action in doPost**

Add before the switch-case's `default`:

```javascript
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
```

- [ ] **Step 3: Add `findUser` helper function**

Add before `addFinding`:

```javascript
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
```

- [ ] **Step 4: Verify template compiles cleanly in the app**

Run: `npx tsc --noEmit`
Expected: No errors related to mockData.ts

---

### Task 2: Update gasApi.ts — Add Login + Remove Mock Fallbacks

**Files:**
- Modify: `src/utils/gasApi.ts`

**Interfaces:**
- Consumes: `DEPLOYMENT_URL` from mockData
- Produces: `gasLogin(username, password)` — returns user object or null
- All fetch functions return `[]` on failure instead of mock data

- [ ] **Step 1: Replace file content**

```typescript
import { DEPLOYMENT_URL } from '../mockData';
import type { AuditFinding, OPD, LogVerifikasiHarian, LogEmail, SmtpConfig } from '../types';

async function gasGet<T>(action: string): Promise<T | null> {
  try {
    const res = await fetch(`${DEPLOYMENT_URL}?action=${action}`);
    const json = await res.json();
    if (json.success) return json.data as T;
    console.warn(`GAS ${action}:`, json.error);
    return null;
  } catch (err) {
    console.warn(`GAS ${action} unreachable:`, err);
    return null;
  }
}

async function gasPost<T>(action: string, payload: Record<string, unknown>): Promise<T | null> {
  try {
    const res = await fetch(DEPLOYMENT_URL, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, ...payload })
    });
    if (res.ok) return true as T;
    const text = await res.text().catch(() => '');
    return text ? JSON.parse(text) : null;
  } catch (err) {
    console.warn(`GAS POST ${action}:`, err);
    return null;
  }
}

export async function gasLogin(username: string, password: string): Promise<{username: string; role: string; nama: string} | null> {
  try {
    const res = await fetch(DEPLOYMENT_URL, {
      method: 'POST', mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'login', username, password })
    });
    if (!res.ok) return null;
    const result = await res.json().catch(() => null);
    if (result?.success) return result.data;
    return null;
  } catch {
    return null;
  }
}

export async function fetchFindings(): Promise<AuditFinding[]> {
  return (await gasGet<AuditFinding[]>('getFindings')) ?? [];
}

export async function fetchOpds(): Promise<OPD[]> {
  return (await gasGet<OPD[]>('getOpds')) ?? [];
}

export async function fetchDailyLogs(): Promise<LogVerifikasiHarian[]> {
  return (await gasGet<LogVerifikasiHarian[]>('getDailyLogs')) ?? [];
}

export async function fetchEmailLogs(): Promise<LogEmail[]> {
  return (await gasGet<LogEmail[]>('getEmailLogs')) ?? [];
}

export async function fetchSmtpConfig(): Promise<SmtpConfig | null> {
  return gasGet<SmtpConfig>('getSmtpConfig');
}

export async function triggerSendReminders(): Promise<boolean> {
  return (await gasPost<{success: boolean}>('sendReminders', {}))?.success ?? false;
}
```

- [ ] **Step 2: Run type check**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 3: Clean Up mockData.ts — Remove INITIAL_* Constants

**Files:**
- Modify: `src/mockData.ts`

- [ ] **Step 1: Remove all INITIAL_* constants**

Remove: `INITIAL_FINDINGS`, `INITIAL_OPDS`, `INITIAL_DAILY_LOGS`, `INITIAL_URGENT_NOTIFS` (entire array declarations and exports).

- [ ] **Step 2: Keep only what's needed**

Keep: `DEPLOYMENT_URL`, `DEFAULT_SMTP_CONFIG`, `APPS_SCRIPT_CODE_TEMPLATE`

Remove unused imports at top: `AuditFinding`, `OPD`, `LogEmail`, `LogVerifikasiHarian`, `UrgentNotification` — keep only `SmtpConfig`.

- [ ] **Step 3: Run type check**

Run: `npx tsc --noEmit`
Expected: No errors (any component still importing INITIAL_* will error here — we'll fix in Task 5)

---

### Task 4: Create LoginPage Component

**Files:**
- Create: `src/components/LoginPage.tsx`

- [ ] **Step 1: Write LoginPage**

```typescript
import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, LogIn } from 'lucide-react';
import { gasLogin } from '../utils/gasApi';

interface LoginPageProps {
  onLogin: (user: { username: string; role: string; nama: string }) => void;
}

export const LoginPage: React.FC<LoginPageProps> = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) { setError('Isi username dan password'); return; }
    setLoading(true);
    setError('');
    const user = await gasLogin(username, password);
    setLoading(false);
    if (user) {
      onLogin(user);
    } else {
      setError('Username atau password salah');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-slate-900 border border-slate-800 rounded-2xl p-8 shadow-2xl">
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-600 via-indigo-600 to-sky-500 p-0.5 shadow-lg mb-4">
            <div className="w-full h-full bg-slate-900 rounded-[14px] flex items-center justify-center">
              <ShieldCheck className="w-9 h-9 text-sky-400" />
            </div>
          </div>
          <h1 className="text-xl font-bold text-white">SiGantiRugi</h1>
          <p className="text-xs text-slate-400 mt-1">Sistem Pengingat & Tindak Lanjut<br />Temuan Kerugian Daerah</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Username</label>
            <input
              type="text" value={username}
              onChange={e => setUsername(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:outline-none"
              placeholder="Masukkan username"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-1">Password</label>
            <input
              type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-800 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-sky-500 focus:outline-none"
              placeholder="Masukkan password"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 text-rose-400 text-xs bg-rose-950/50 border border-rose-800/50 rounded-xl px-3 py-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {error}
            </div>
          )}

          <button
            type="submit" disabled={loading}
            className="w-full py-2.5 bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-semibold rounded-xl text-sm shadow-lg transition flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <LogIn className="w-4 h-4" />
            )}
            {loading ? 'Memproses...' : 'Masuk'}
          </button>
        </form>

        <p className="text-[10px] text-slate-600 text-center mt-6">
          Inspektorat Daerah Kabupaten/Kota<br />Terintegrasi Google Apps Script
        </p>
      </div>
    </div>
  );
};
```

---

### Task 5: Update App.tsx — Login Gate + Remove Mock Imports

**Files:**
- Modify: `src/App.tsx`

- [ ] **Step 1: Replace imports**

Remove: `INITIAL_FINDINGS`, `INITIAL_OPDS`, `INITIAL_DAILY_LOGS`, `INITIAL_URGENT_NOTIFS`
Keep: `DEFAULT_SMTP_CONFIG`, `DEPLOYMENT_URL`
Remove: `fetchFindings`, `fetchOpds`, `fetchDailyLogs`, `fetchEmailLogs`, `fetchSmtpConfig` from gasApi (if unused)
Add: `import { LoginPage } from './components/LoginPage';`

- [ ] **Step 2: Add user state + login gate**

Add state:
```typescript
const [user, setUser] = useState<{username: string; role: string; nama: string} | null>(null);
```

At top of return, before everything:
```typescript
if (!user) return <LoginPage onLogin={setUser} />;
```

- [ ] **Step 3: Initialize state with empty arrays instead of INITIAL_***

```typescript
const [selectedOpdId, setSelectedOpdId] = useState<string>('');
const [findings, setFindings] = useState<AuditFinding[]>([]);
const [opdList, setOpdList] = useState<OPD[]>([]);
const [dailyLogs, setDailyLogs] = useState<LogVerifikasiHarian[]>([]);
const [recentEmailLogs, setRecentEmailLogs] = useState<LogEmail[]>([]);
const [urgentNotifications, setUrgentNotifications] = useState<UrgentNotification[]>([]);
```

- [ ] **Step 4: Simplify useEffect — fetch only, no mock comparisons**

```typescript
useEffect(() => {
  Promise.all([
    fetchFindings(), fetchOpds(), fetchDailyLogs(), fetchEmailLogs(), fetchSmtpConfig()
  ]).then(([findings, opds, logs, emails, smtp]) => {
    if (findings.length) setFindings(findings);
    if (opds.length) setOpdList(opds);
    if (logs.length) setDailyLogs(logs);
    if (emails.length) setRecentEmailLogs(emails);
    if (smtp) { setSmtpConfig(smtp); setIsGasConnected(true); }
  }).catch(() => {});
}, []);
```

- [ ] **Step 5: Pass user.nama to Navbar, remove userRole references**

In Navbar usage, replace `currentRole` with hardcoded `'admin'` or remove role-related props.
Remove `onRoleChange` prop.
Add `userName={user.nama}` and `userRole={user.role}` props to Navbar.

- [ ] **Step 6: Run type check**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 6: Update Navbar — Remove Role Switcher

**Files:**
- Modify: `src/components/Navbar.tsx`

- [ ] **Step 1: Replace Navbar props interface**

```typescript
interface NavbarProps {
  userName: string;
  userRole: string;
  opdList: OPD[];
  selectedOpdId: string;
  onOpdSelect: (opdId: string) => void;
  urgentNotifications: UrgentNotification[];
  onMarkNotificationRead: (notifId: string) => void;
  onOpenUrgentModal: () => void;
  isGasActive: boolean;
  onTriggerGasManual: () => void;
  isTriggering: boolean;
  gasDeploymentUrl?: string;
}
```

- [ ] **Step 2: Replace role selector tabs with user badge**

Replace the admin/opd/pimpinan button group with:
```typescript
<div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-lg border border-slate-700">
  <ShieldCheck className="w-4 h-4 text-sky-400" />
  <span className="text-xs text-slate-300 font-medium">{userName}</span>
  <span className="px-1.5 py-0.5 text-[10px] font-semibold rounded bg-sky-500/20 text-sky-300 border border-sky-500/30 uppercase">{userRole}</span>
</div>
```

- [ ] **Step 3: Remove the OPD selector** (the `<select>` element after role tabs, which was conditional on `currentRole === 'opd'`)

- [ ] **Step 4: Run type check**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 7: Clean Up Remaining Components

**Files:**
- Modify: `src/components/OverviewDashboard.tsx`
- Modify: `src/components/FindingsTable.tsx`
- Possibly: `src/components/ExecutiveAnalytics.tsx`, `src/components/OpdAccountManager.tsx`

- [ ] **Step 1: Check and remove unused mock imports**

Search all `*.tsx` files for any remaining `INITIAL_*` or `from '../mockData'` imports and remove them.

- [ ] **Step 2: Update FindingsTable props** — remove `userRole` and `currentOpdId` if unused or hardcode to 'admin'

- [ ] **Step 3: Run type check**

Run: `npx tsc --noEmit`
Expected: No errors

---

### Task 8: Final Build Verification

- [ ] **Step 1: Build the app**

Run: `npm run build`
Expected: `dist/` directory created, no errors

- [ ] **Step 2: Verify empty state rendering**

The app should render the login page first, then show empty dashboards (no crash) when no data is returned from GAS.
