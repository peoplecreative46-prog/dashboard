# 📚 Dashboard Publikasi Ilmiah & Planning Goal (GitHub Pages + Google Sheets)

Paket ini siap langsung di-deploy ke **GitHub Pages** menggunakan satu file utama `index.html` yang sudah terisi penuh dengan **54 data publikasi & naskah** serta **4 Roadmap Planning Goal** dari file `Monitoring_Jurnal_Planning_Goal_V2.xlsx` (**Ahmad • IAIN Parepare**).

Dilengkapi **Sistem Login Admin** untuk menambah jurnal baru, menggeser slider progres naskah secara langsung, menambah sitasi (`+1`), memindahkan tahapan di papan Kanban, serta menyinkronkan data dua arah dengan **Google Sheets**.

---

## 📦 Isi Paket Folder Ini

1. **`index.html`** — File utama dashboard web all-in-one (HTML + Tailwind CSS + Chart.js + Logika CRUD + Sistem Login Admin + 54 Data Awal).
2. **`google-apps-script/Code.gs`** — Kode backend jembatan API untuk dipasang di menu `Extensions > Apps Script` pada Google Sheets Anda.
3. **`database-csv/Monitoring_Jurnal.csv`** & **`Roadmap_Goals.csv`** — Cadangan tabel CSV rapi dari file Excel Anda (opsional, karena dashboard sudah memiliki tombol **1-Klik Upload Data Awal ke Google Sheets**).
4. **`README.md`** — Panduan pemasangan lengkap.

---

## 🔐 Akun Login Admin Default

* **Username:** `ahmad`
* **Password:** `admin123`

> **Catatan Keamanan:**
> * Pengunjung biasa (tanpa login) hanya bisa melihat grafik, statistik H-Index/i10-Index, tabel jurnal, Kanban, dan Roadmap (**Mode Publik / Read-Only**).
> * Setelah Google Sheets dihubungkan, verifikasi password dilakukan langsung di sisi server **Google Apps Script** (`Code.gs`). Anda dapat mengganti username & password kapan saja langsung dari menu **⚙️ Pengaturan > Ubah Username & Password Admin** di dalam dashboard.

---

## 🚀 Langkah 1: Siapkan Database Google Sheets (3 Menit)

1. Buka [Google Sheets](https://sheets.new) dan buat **1 spreadsheet kosong baru** (beri nama misalnya `Database Monitoring Jurnal`).
2. Klik menu **Extensions (Ekstensi) > Apps Script**.
3. Hapus kode bawaan di `Code.gs`, lalu buka file **`google-apps-script/Code.gs`** dari folder ini, salin seluruh isinya, dan tempel (*paste*) ke editor Apps Script. Klik **Save (Ctrl+S)**.
4. Klik tombol biru **Deploy > New deployment** di pojok kanan atas:
   * Klik ikon roda gigi pada *Select type* > pilih **Web app**.
   * **Description:** `API Dashboard Jurnal`
   * **Execute as:** `Me` (email Google Anda)
   * **Who has access:** **`Anyone` (Siapa saja)** *(Wajib dipilih agar halaman GitHub Pages Anda dapat membaca & menyimpan perubahan)*.
5. Klik **Deploy** > klik **Authorize access** > pilih akun Google Anda > klik *Advanced* > *Go to project (unsafe)* > **Allow**.
6. Salin **Web App URL** yang muncul (berakhiran `/exec`).

---

## 🌐 Langkah 2: Tanam URL & Upload ke GitHub Pages (2 Menit)

Agar dashboard otomatis terhubung ke Google Sheets saat dibuka dari HP maupun laptop mana pun:

1. *(Opsional tapi disarankan)* Buka file `index.html` dengan Notepad / VS Code, cari baris `const HARDCODED_GAS_URL = "";` (sekitar baris ke-480), lalu tempel Web App URL Anda di antara tanda kutip:
   ```javascript
   const HARDCODED_GAS_URL = "https://script.google.com/macros/s/AKfycbxxxx.../exec";
   ```
   *(Atau Anda juga bisa menempel URL tersebut langsung lewat tombol **⚙️ Pengaturan** di pojok kanan atas dashboard).*
2. Login ke [GitHub](https://github.com) > klik **New repository**:
   * Nama repository: misalnya `monitoring-jurnal`
   * Pilih **Public** > klik **Create repository**.
3. Klik **uploading an existing file** > tarik/pilih file **`index.html`** (dan `README.md` jika ingin) > klik **Commit changes**.
4. Masuk ke tab **Settings** di repository tersebut > pilih menu **Pages** di sebelah kiri:
   * Pada bagian **Branch**, ubah `None` menjadi **`main`** (folder `/root`), lalu klik **Save**.
5. Tunggu sekitar 1 menit, lalu buka alamat website GitHub Pages Anda (`https://username-anda.github.io/monitoring-jurnal/`).

---

## ⚡ Langkah 3: Inisialisasi 54 Data Awal ke Google Sheets (1 Klik!)

Saat website dashboard pertama kali dibuka:
1. Klik tombol **Login Admin** di pojok kanan atas (`ahmad` / `admin123`).
2. Klik ikon **⚙️ (Pengaturan)** di pojok kanan atas.
3. Pastikan **URL Web App Google Apps Script** sudah terisi, lalu klik tombol hijau **"Upload Seluruh Data Saat Ini ke Google Sheets"**.
4. Selesai! Google Sheets Anda akan otomatis membuat tab `Monitoring_Jurnal`, `Roadmap_Goals`, dan `Profil_Dashboard` lengkap dengan ke-54 artikel dan 4 target Planning Goal Anda.
