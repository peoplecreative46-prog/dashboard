/**
 * ============================================================================
 * BACKEND API GOOGLE SHEETS — DASHBOARD PUBLIKASI ILMIAH & PLANNING GOAL
 * ============================================================================
 * Cara Pasang:
 * 1. Buka file Google Sheets baru di Google Drive Anda.
 * 2. Klik menu Extensions (Ekstensi) > Apps Script.
 * 3. Hapus semua kode di Code.gs, lalu tempel (paste) seluruh kode ini.
 * 4. Klik ikon Simpan (Ctrl+S), lalu klik tombol "Deploy" > "New deployment".
 * 5. Pilih jenis: "Web app":
 *    - Description: API Dashboard Jurnal
 *    - Execute as: Me (Email Anda)
 *    - Who has access: Anyone (Siapa saja)  <-- WAJIB agar GitHub Pages bisa akses
 * 6. Klik Deploy, berikan izin akses (Authorize access), lalu salin Web App URL.
 * 7. Tempel Web App URL tersebut di menu Pengaturan Cloud pada Dashboard Anda
 *    (atau isi di variabel HARDCODED_GAS_URL di dalam index.html).
 * ============================================================================
 */

const DEFAULT_ADMIN_USER = 'ahmad';
const DEFAULT_ADMIN_PASS = 'admin123'; // Bisa diubah langsung dari menu Admin di Dashboard!

const SHEET_JURNAL  = 'Monitoring_Jurnal';
const SHEET_GOALS   = 'Roadmap_Goals';
const SHEET_PROFILE = 'Profil_Dashboard';

const JURNAL_HEADERS = [
  'id', 'no', 'judul', 'jurnal', 'vol', 'indeks', 'penulis',
  'status', 'progres', 'tahun', 'tglMulai', 'deadline', 'sitasi', 'catatan', 'link'
];

const GOAL_HEADERS = [
  'id', 'periode', 'target', 'prioritas', 'status', 'progres', 'catatan'
];

const PROFILE_HEADERS = ['key', 'value'];

/**
 * Inisialisasi otomatis struktur tabel Google Sheets jika belum ada
 */
function ensureSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  let shJurnal = ss.getSheetByName(SHEET_JURNAL);
  if (!shJurnal) {
    shJurnal = ss.insertSheet(SHEET_JURNAL);
    shJurnal.appendRow(JURNAL_HEADERS);
    shJurnal.getRange(1, 1, 1, JURNAL_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#1e293b')
      .setFontColor('#ffffff');
    shJurnal.setFrozenRows(1);
  }

  let shGoals = ss.getSheetByName(SHEET_GOALS);
  if (!shGoals) {
    shGoals = ss.insertSheet(SHEET_GOALS);
    shGoals.appendRow(GOAL_HEADERS);
    shGoals.getRange(1, 1, 1, GOAL_HEADERS.length)
      .setFontWeight('bold')
      .setBackground('#0f766e')
      .setFontColor('#ffffff');
    shGoals.setFrozenRows(1);
  }

  let shProfile = ss.getSheetByName(SHEET_PROFILE);
  if (!shProfile) {
    shProfile = ss.insertSheet(SHEET_PROFILE);
    shProfile.appendRow(PROFILE_HEADERS);
    shProfile.getRange(1, 1, 1, 2)
      .setFontWeight('bold')
      .setBackground('#312e81')
      .setFontColor('#ffffff');
    shProfile.setFrozenRows(1);
    const defaultProf = [
      ['nama', 'AHMAD'],
      ['afiliasi', 'IAIN PAREPARE'],
      ['subjudul', 'Rekam Jejak Google Scholar, Progres Naskah Aktif, & Target Publikasi Bereputasi'],
      ['scholarUrl', 'https://scholar.google.com/'],
      ['sintaUrl', 'https://sinta.kemdikbud.go.id/'],
      ['orcidUrl', ''],
      ['targetHIndex', '6']
    ];
    shProfile.getRange(2, 1, defaultProf.length, 2).setValues(defaultProf);
  }

  return { ss, shJurnal, shGoals, shProfile };
}

/**
 * Ambil kredensial Admin dari ScriptProperties (atau default jika belum diset)
 */
function getCredentials() {
  const props = PropertiesService.getScriptProperties();
  let user = props.getProperty('ADMIN_USER');
  let pass = props.getProperty('ADMIN_PASS');
  if (!user) {
    user = DEFAULT_ADMIN_USER;
    props.setProperty('ADMIN_USER', user);
  }
  if (!pass) {
    pass = DEFAULT_ADMIN_PASS;
    props.setProperty('ADMIN_PASS', pass);
  }
  return { user, pass };
}

function checkAuth(username, password) {
  const creds = getCredentials();
  return (
    String(username || '').trim().toLowerCase() === String(creds.user).trim().toLowerCase() &&
    String(password || '') === String(creds.pass)
  );
}

/**
 * Helper konversi Sheet ke Array of Objects
 */
function sheetToObjects(sheet, headers) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return [];
  const data = sheet.getRange(2, 1, lastRow - 1, headers.length).getValues();
  return data
    .filter(row => row[0] !== '' && row[0] !== null)
    .map(row => {
      const obj = {};
      headers.forEach((h, i) => {
        let val = row[i];
        if (val instanceof Date) {
          val = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
        }
        if (['no', 'progres', 'tahun', 'sitasi'].indexOf(h) !== -1) {
          val = Number(val) || 0;
        } else {
          val = val === null || val === undefined ? '' : String(val);
        }
        obj[h] = val;
      });
      return obj;
    });
}

function getProfileObject(shProfile) {
  const lastRow = shProfile.getLastRow();
  const prof = {};
  if (lastRow > 1) {
    const rows = shProfile.getRange(2, 1, lastRow - 1, 2).getValues();
    rows.forEach(r => {
      if (r[0]) prof[String(r[0])] = r[1];
    });
  }
  if (prof.targetHIndex) prof.targetHIndex = Number(prof.targetHIndex) || 6;
  return prof;
}

function jsonResponse(payload) {
  return ContentService
    .createTextOutput(JSON.stringify(payload))
    .setMimeType(ContentService.MimeType.JSON);
}

/**
 * GET: Membaca seluruh data untuk ditampilkan di Dashboard publik maupun admin
 */
function doGet(e) {
  try {
    const { shJurnal, shGoals, shProfile } = ensureSheets();
    const journals = sheetToObjects(shJurnal, JURNAL_HEADERS);
    const goals    = sheetToObjects(shGoals, GOAL_HEADERS);
    const profile  = getProfileObject(shProfile);

    return jsonResponse({
      ok: true,
      journals: journals,
      goals: goals,
      profile: profile,
      isEmpty: journals.length === 0,
      serverTime: new Date().toISOString()
    });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  }
}

/**
 * POST: Memproses Login dan seluruh perubahan data (CRUD) dengan proteksi Password Admin
 */
function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(15000);

  try {
    const body = JSON.parse(e.postData.contents || '{}');
    const action = body.action || '';
    const auth = body.auth || {};

    // 1. Verifikasi Login
    if (action === 'login') {
      if (checkAuth(auth.username, auth.password)) {
        return jsonResponse({ ok: true, message: 'Login Admin berhasil diverifikasi oleh Google Sheets!' });
      }
      return jsonResponse({ ok: false, error: 'Username atau Password Admin salah!' });
    }

    // Semua aksi tulis di bawah ini wajib lolos autentikasi Admin
    if (!checkAuth(auth.username, auth.password)) {
      return jsonResponse({ ok: false, error: 'Akses ditolak: Kredensial Admin tidak valid.' });
    }

    const { shJurnal, shGoals, shProfile } = ensureSheets();

    // 2. Ganti Password Admin
    if (action === 'changePassword') {
      const newUser = String(body.newUsername || '').trim();
      const newPass = String(body.newPassword || '');
      if (!newUser || newPass.length < 4) {
        return jsonResponse({ ok: false, error: 'Username wajib diisi dan password minimal 4 karakter.' });
      }
      const props = PropertiesService.getScriptProperties();
      props.setProperty('ADMIN_USER', newUser);
      props.setProperty('ADMIN_PASS', newPass);
      return jsonResponse({ ok: true, message: 'Kredensial Admin berhasil diperbarui di server!' });
    }

    // 3. Simpan / Update 1 Data Jurnal
    if (action === 'saveJournal') {
      const item = body.item;
      if (!item || !item.id) return jsonResponse({ ok: false, error: 'Data jurnal tidak valid.' });
      upsertRow(shJurnal, JURNAL_HEADERS, item);
      return jsonResponse({ ok: true, message: 'Data jurnal tersimpan ke Google Sheets.' });
    }

    // 4. Hapus 1 Data Jurnal
    if (action === 'deleteJournal') {
      const deleted = deleteRowById(shJurnal, body.id);
      return jsonResponse({ ok: true, deleted: deleted, message: 'Data jurnal dihapus dari Google Sheets.' });
    }

    // 5. Simpan / Update 1 Target Planning Goal
    if (action === 'saveGoal') {
      const item = body.item;
      if (!item || !item.id) return jsonResponse({ ok: false, error: 'Data goal tidak valid.' });
      upsertRow(shGoals, GOAL_HEADERS, item);
      return jsonResponse({ ok: true, message: 'Target goal tersimpan ke Google Sheets.' });
    }

    // 6. Hapus 1 Target Planning Goal
    if (action === 'deleteGoal') {
      const deleted = deleteRowById(shGoals, body.id);
      return jsonResponse({ ok: true, deleted: deleted, message: 'Target goal dihapus dari Google Sheets.' });
    }

    // 7. Simpan Profil Header Dashboard
    if (action === 'saveProfile') {
      const prof = body.profile || {};
      shProfile.clearContents();
      shProfile.appendRow(PROFILE_HEADERS);
      const rows = Object.keys(prof).map(k => [k, String(prof[k] ?? '')]);
      if (rows.length > 0) {
        shProfile.getRange(2, 1, rows.length, 2).setValues(rows);
      }
      return jsonResponse({ ok: true, message: 'Profil dashboard berhasil diperbarui.' });
    }

    // 8. Seed / Sinkronisasi Penuh seluruh data dari Dashboard ke Google Sheets (1-Klik)
    if (action === 'seedAllData') {
      const journals = Array.isArray(body.journals) ? body.journals : [];
      const goals    = Array.isArray(body.goals) ? body.goals : [];
      const prof     = body.profile || null;

      shJurnal.clearContents();
      shJurnal.appendRow(JURNAL_HEADERS);
      if (journals.length > 0) {
        const jRows = journals.map(j => JURNAL_HEADERS.map(h => j[h] !== undefined && j[h] !== null ? j[h] : ''));
        shJurnal.getRange(2, 1, jRows.length, JURNAL_HEADERS.length).setValues(jRows);
      }

      shGoals.clearContents();
      shGoals.appendRow(GOAL_HEADERS);
      if (goals.length > 0) {
        const gRows = goals.map(g => GOAL_HEADERS.map(h => g[h] !== undefined && g[h] !== null ? g[h] : ''));
        shGoals.getRange(2, 1, gRows.length, GOAL_HEADERS.length).setValues(gRows);
      }

      if (prof) {
        shProfile.clearContents();
        shProfile.appendRow(PROFILE_HEADERS);
        const pRows = Object.keys(prof).map(k => [k, String(prof[k] ?? '')]);
        if (pRows.length > 0) {
          shProfile.getRange(2, 1, pRows.length, 2).setValues(pRows);
        }
      }

      return jsonResponse({
        ok: true,
        message: 'Sinkronisasi penuh berhasil! ' + journals.length + ' jurnal & ' + goals.length + ' target tersimpan.'
      });
    }

    return jsonResponse({ ok: false, error: 'Action tidak dikenali: ' + action });
  } catch (err) {
    return jsonResponse({ ok: false, error: err.message });
  } finally {
    lock.releaseLock();
  }
}

function upsertRow(sheet, headers, item) {
  const lastRow = sheet.getLastRow();
  const rowValues = headers.map(h => (item[h] !== undefined && item[h] !== null ? item[h] : ''));

  if (lastRow > 1) {
    const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (let i = 0; i < ids.length; i++) {
      if (String(ids[i][0]) === String(item.id)) {
        sheet.getRange(i + 2, 1, 1, headers.length).setValues([rowValues]);
        return;
      }
    }
  }
  sheet.appendRow(rowValues);
}

function deleteRowById(sheet, targetId) {
  const lastRow = sheet.getLastRow();
  if (lastRow <= 1) return false;
  const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
  for (let i = ids.length - 1; i >= 0; i--) {
    if (String(ids[i][0]) === String(targetId)) {
      sheet.deleteRow(i + 2);
      return true;
    }
  }
  return false;
}
