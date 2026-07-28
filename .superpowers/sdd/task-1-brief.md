# Task 1: Update GAS template with Users sheet + login action

## Location
File: `src/mockData.ts`
Symbol: `APPS_SCRIPT_CODE_TEMPLATE` (template literal string)

## What to do

### Step 1: Add Users sheet block to `setupSpreadsheetDatabase`
After the Log_Verifikasi_Harian sheet block, before the Logger.log line, add:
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

### Step 2: Add `login` case in `doPost` switch
Before the `default:` case:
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

### Step 3: Add `findUser` helper function
Before the `addFinding` function:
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

## Verification
Run `npx tsc --noEmit` to verify TypeScript compilation still passes.

## Context
The template literal uses backticks as the outer delimiter. The inner GAS code is plain JavaScript. Use Edit tool with surgical insertions — find exact anchor lines, do NOT rewrite the file.
