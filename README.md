# FlipPlay — Demo Modul 6

FlipPlay adalah aplikasi katalog anime, manga, drama, dan light novel. Project ini merupakan pengembangan dari API Laravel Demo Modul 5: backend tetap digunakan, kemudian ditambahkan frontend JavaScript murni untuk autentikasi JWT, pengaturan role, Creator Studio, upload file, loading state, dan penanganan error.

## Teknologi

- Backend: Laravel 12, PHP 8.2+, MySQL atau SQLite.
- Autentikasi: JWT (`php-open-source-saver/jwt-auth`).
- Frontend: HTML, CSS, JavaScript murni (`fetch`, `FormData`, `localStorage`).
- Pengujian API: Postman Collection pada `postman/FlipPlay-Modul-6.postman_collection.json`.

## Struktur folder penting

```text
flipplay-api/
├── app/                       # Controller, model, middleware, resource
├── bootstrap/                 # Bootstrap Laravel dan alias middleware role
├── config/cors.php            # Pengaturan CORS
├── database/                  # Migration dan seeder akun demo
├── docs/API.md                # Dokumentasi endpoint
├── frontend/
│   ├── index.html             # Halaman beranda, login/register, Creator Studio
│   ├── styles.css             # Tampilan responsif
│   ├── app.js                 # Integrasi API terpusat melalui apiFetch
│   └── config.js              # Base URL API frontend
├── postman/                   # Collection pengujian API
├── routes/api.php             # Endpoint REST API
├── .env.example               # Template konfigurasi tanpa secret
└── README.md
```

## Persiapan backend

1. Pastikan PHP 8.2+, Composer, dan database tersedia.
2. Buka terminal pada folder root project (`flipplay-api`).
3. Salin `.env.example` menjadi `.env`.
4. Buat database MySQL bernama `flipplay` melalui phpMyAdmin/HeidiSQL (atau gunakan nama database milikmu), lalu sesuaikan `DB_DATABASE`, `DB_USERNAME`, dan `DB_PASSWORD` pada `.env`. Jika kamu ingin memakai SQLite, ubah `DB_CONNECTION=sqlite` dan buat file `database/database.sqlite`.
5. Jalankan perintah:

   ```bash
   composer install
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve
   ```

   `key:generate` dan `jwt:secret` dilakukan satu kali saat menyiapkan instalasi baru. Jika project sudah memiliki `.env` dan key yang valid, jangan mengganti key tanpa alasan.
6. Backend berjalan pada `http://127.0.0.1:8000`.

## Menjalankan frontend

1. Buka folder `frontend` di VS Code.
2. Buka `frontend/config.js`, pastikan `API_BASE_URL` mengarah ke backend, contoh:

   ```js
   window.FLIPPLAY_CONFIG = {
     API_BASE_URL: 'http://127.0.0.1:8000/api'
   };
   ```
3. Jalankan `frontend/index.html` memakai ekstensi VS Code **Live Server**. Biasanya alamatnya `http://127.0.0.1:5500`.
4. Pastikan origin frontend tersebut diizinkan pada `config/cors.php` (default project sudah mengizinkan localhost port 5500 dan 5501).

## Akun demo

Seeder menyediakan akun berikut untuk pengujian lokal:

| Role | Email | Password |
|---|---|---|
| user | `test@example.com` | `password` |
| creator | `creator@example.com` | `password` |

Akun tersebut hanya untuk demo lokal. Jangan gunakan password contoh di production. Registrasi dari halaman frontend selalu membuat role `user`; role creator diberikan melalui seeder/admin, bukan pilihan pada form registrasi publik.

## Fitur yang sesuai Demo Modul 6

- Register dan login; token JWT serta role disimpan di `localStorage`.
- Semua request API diproses melalui satu fungsi `apiFetch` yang mengatur base URL, Bearer token, header, dan `response.ok`.
- Katalog utama mengambil data nyata dari `GET /api/media`.
- Menu Creator Studio hanya muncul untuk role creator; akses URL langsung dijaga oleh route guard frontend dan middleware backend.
- Creator membuat konten melalui `POST /api/creator/studio/media` dengan `FormData`, termasuk file cover.
- Creator dapat menghapus konten miliknya melalui `DELETE /api/creator/studio/media/{id}`.
- `file_url` dari API digunakan untuk menampilkan cover.
- Loading state, tombol submit nonaktif saat request, error validasi per field, dan pesan untuk 401/403.
- Logout memanggil endpoint API dan menghapus token dari browser.

## Pengujian Postman

1. Import `postman/FlipPlay-Modul-6.postman_collection.json` ke Postman.
2. Pilih collection **FlipPlay - Modul 6** lalu buka Variables.
3. Pastikan `base_url` = `http://127.0.0.1:8000/api`.
4. Jalankan **Login Creator** untuk menyimpan `creator_token` otomatis, atau **Login User** untuk `user_token`.
5. Uji endpoint Creator Studio dengan token creator. Coba juga token user untuk memastikan server membalas `403`.
6. Dokumentasi method, endpoint, auth, role, dan deskripsi lengkap ada di `docs/API.md`.

## Skenario demo sesuai modul

1. Register akun baru lalu login. Role harus `user`.
2. Pastikan katalog tampil dan menu Creator Studio tidak terlihat.
3. Coba buka `#studio` secara langsung; akun user harus dialihkan.
4. Login sebagai creator demo; menu Creator Studio tampil.
5. Tambahkan konten tanpa judul untuk melihat validasi per field, lalu tambahkan konten valid dengan file cover.
6. Pastikan konten muncul di beranda dan cover memakai URL `file_url` dari API.
7. Hapus salah satu konten dari Creator Studio.
8. Hapus token `flipplay_access_token` dari Local Storage melalui DevTools (tidak perlu menutup browser), lalu coba aksi protected seperti menghapus konten; frontend menyinkronkan token dari Local Storage, request tanpa token ditolak, dan aplikasi mengarahkan ke login dengan pesan sesi berakhir.
9. Login kembali dan logout. Pastikan token hilang dan aksi protected tanpa token ditolak backend.

## Catatan keamanan

- `.env` tidak boleh di-commit atau dibagikan. Simpan secret hanya di environment lokal/hosting.
- `.env.example` hanya template; isi `APP_KEY` dan `JWT_SECRET` melalui proses generate masing-masing instalasi.
- Sebelum production, set `APP_ENV=production`, `APP_DEBUG=false`, database production, `FRONTEND_URL` sesuai domain frontend, serta CORS sesuai origin tersebut.
- Untuk hosting dengan filesystem ephemeral, gunakan persistent volume/object storage agar file upload tidak hilang saat redeploy.
