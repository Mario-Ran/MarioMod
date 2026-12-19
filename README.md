# MarioMod

Website katalog game responsif, dibuat dengan HTML, CSS, dan JavaScript biasa.

## Menjalankan di HP / komputer
1. Ekstrak folder `MarioMod`.
2. Buka `index.html` di browser, atau gunakan ekstensi Live Server di editor.
3. Data game dan postingan demo disimpan di `localStorage` browser.

## Deploy ke Vercel
1. Buat akun di https://vercel.com
2. Buat repository GitHub baru dan upload isi folder ini, atau import folder melalui Vercel.
3. Pilih framework preset **Other**.
4. Build Command dan Output Directory bisa dikosongkan (atau Output Directory `.`).
5. Deploy. Vercel akan memberikan alamat `*.vercel.app`.

## Catatan penting sebelum dipublikasikan
- Panel admin ini hanya demo frontend. Password awal `mariomod2026` ada di `app.js` dan dapat dilihat siapa pun yang membuka source website. Ini BUKAN autentikasi aman.
- Data admin tersimpan hanya di browser/perangkat yang digunakan. Perubahan tidak otomatis tersinkron ke pengunjung lain dan dapat hilang saat data browser dihapus.
- Untuk website publik sungguhan, hubungkan backend/database dan autentikasi server (misalnya Supabase atau Firebase) sebelum mengandalkan panel admin.
- Kolom “Link sumber resmi” sebaiknya diarahkan ke situs resmi/penerbit atau sumber yang memang memiliki izin distribusi. Periksa file sebelum mengunduh atau memasangnya.
- Gambar dari URL eksternal membutuhkan koneksi internet.

## Struktur
- `index.html` — struktur halaman
- `style.css` — desain dan responsif
- `app.js` — pencarian, kategori, detail, admin demo, komunitas demo
