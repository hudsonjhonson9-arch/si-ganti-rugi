# SiGantiRugi — GAS-based Login & Mock Data Removal

## Summary

Replace mock data with live GAS API calls, remove role-switching UI, add a login page authenticated via Google Apps Script web app.

## Architecture

```
[Login Page] → POST {action:"login", username, password} → GAS doPost()
                                                           ↓
                                                Cek sheet "Users"
                                                           ↓
                                                Return {success, user: {username, role, nama}}
                                                           ↓
[Main App] — all data fetched via gasGet() from real sheets
             fallback: [] empty array (not mock data)
```

## Changes

### 1. GAS Template (`mockData.ts` — APPS_SCRIPT_CODE_TEMPLATE)

- Add `doPost` case `"login"`: lookup username in sheet `Users`, compare plaintext password, return `{user: {username, role, nama}}` or `{success:false, error:"..."}`
- Add `setupSpreadsheetDatabase` section for sheet `Users` (columns: `USERNAME | PASSWORD | ROLE | NAMA_OPD`)
- Keep existing `doGet`/`doPost` actions intact

### 2. Login Page (`src/components/LoginPage.tsx`)

- Full-screen centered card with SiGantiRugi branding
- Fields: username (text), password (password)
- Submit → calls `gasLogin()` from gasApi
- On success → callback `onLogin(user)` to App
- On fail → show error message inline
- No registration, no forgot password, no role selector

### 3. App.tsx

- State: `user: {username, role, nama} | null`
- If no user: render `<LoginPage onLogin={setUser} />`
- If user exists: render current dashboard (no change to layout)
- Role switcher in Navbar removed entirely
- Fetch all data on mount only after login

### 4. Navbar

- Remove admin/opd/pimpinan role tabs
- Remove OPD selector dropdown
- Show username & role badge instead
- Keep notification bell, GAS status, brand logo

### 5. gasApi.ts

- Add `gasLogin(username, password): Promise<{username, role, nama} | null>`
- Remove all INITIAL_* mock fallbacks — return `[]` on failure
- Keep same fetch signatures

### 6. Mock data removal

- `mockData.ts` keeps only: `DEFAULT_SMTP_CONFIG`, `DEPLOYMENT_URL`, `APPS_SCRIPT_CODE_TEMPLATE`
- Remove `INITIAL_FINDINGS`, `INITIAL_OPDS`, `INITIAL_DAILY_LOGS`, `INITIAL_URGENT_NOTIFS`
- Components that imported these now use empty arrays or handle null

### 7. Admin account

- Username: `inspektoratsumbabarat`
- Password: to be set in the Users sheet
- Role: `admin`
- Inserted by running `setupSpreadsheetDatabase()` in Apps Script editor

## Files changed

| File | Change |
|------|--------|
| `src/mockData.ts` | Remove INITIAL_* constants, update GAS template with Users sheet + login action |
| `src/utils/gasApi.ts` | Add `gasLogin()`, remove mock fallbacks |
| `src/components/LoginPage.tsx` | New file |
| `src/App.tsx` | Login gate, remove role switcher references |
| `src/components/Navbar.tsx` | Remove role tabs and OPD selector |
| `src/components/OverviewDashboard.tsx` | Remove role-related props |
| `src/components/FindingsTable.tsx` | Remove role-related props |
| Various components | Clean up unused imports |

## Deployment

- Vite build, deploy to Vercel as static SPA
- Set GAS deployment URL in `DEPLOYMENT_URL` constant
- No environment variables needed since GAS handles auth
