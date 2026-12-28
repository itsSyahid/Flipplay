# FlipPlay API — Demo Modul 5

Project ini merupakan kelanjutan FlipPlay API Modul 4. Fitur tambahan:
- JWT register/login/me/refresh/logout.
- Role `user` dan `creator` dengan middleware `role:creator`.
- Creator Studio: CRUD media milik creator yang sedang login.
- Upload file ke `storage/app/public/media` dan URL publik pada properti `file_url`.
- Katalog media publik dan koleksi pribadi dengan Bearer token.

## Menjalankan project
1. Salin `.env.example` menjadi `.env`, lalu sesuaikan konfigurasi database jika diperlukan.
2. Jalankan:
   ```bash
   composer install
   php artisan key:generate
   php artisan jwt:secret
   php artisan migrate --seed
   php artisan storage:link
   php artisan serve
   ```
   `key:generate` dan `jwt:secret` cukup dijalankan saat menyiapkan project baru.
3. Seeder membuat akun demo berikut untuk pengujian lokal:
   - User: `test@example.com` / `password`
   - Creator: `creator@example.com` / `password`

   Ganti password demo dan jangan gunakan akun seeder ini di production. Registrasi publik hanya membuat role `user`; field `role` pada request registrasi ditolak.

## Endpoint utama
| Method | Endpoint | Akses |
|---|---|---|
| POST | `/api/auth/register` | Publik |
| POST | `/api/auth/login` | Publik |
| GET | `/api/auth/me` | Bearer token |
| POST | `/api/auth/refresh` | Bearer token |
| POST | `/api/auth/logout` | Bearer token |
| GET | `/api/media` | Publik |
| GET | `/api/media/{id}` | Publik |
| GET | `/api/my/collection` | Bearer token |
| POST | `/api/my/collection/{media}` | Bearer token |
| DELETE | `/api/my/collection/{media}` | Bearer token |
| GET | `/api/creator/studio/media` | Creator |
| POST | `/api/creator/studio/media` | Creator |
| PATCH/PUT | `/api/creator/studio/media/{id}` | Creator pemilik |
| DELETE | `/api/creator/studio/media/{id}` | Creator pemilik |

## Pengujian upload Postman
Untuk `POST /api/creator/studio/media`, pilih Body > form-data:
- `title` (Text)
- `type` (Text: anime/manga/drama/light_novel)
- `genre`, `description` (Text, opsional)
- `release_year` (Text angka, opsional)
- `file` (File: jpg/png/webp/mp4/mov/pdf; maksimal 50 MB)

Atur Authorization > Bearer Token memakai `access_token` dari login akun creator.

## Checklist pengujian Postman
Jalankan server dengan `php artisan serve`, lalu gunakan base URL `http://127.0.0.1:8000`. Simpan `access_token` hasil login sebagai Bearer token sesuai akun yang sedang diuji.

| Skenario | Hasil yang diharapkan |
|---|---|
| Registrasi tanpa role | `201`, role user |
| Registrasi dengan `role: creator` atau email duplikat | `422` |
| Login creator demo (`creator@example.com` / `password`) | `200`, simpan `access_token` |
| Login dengan password salah | `401` |
| `GET /api/auth/me` tanpa token / dengan token | `401` / `200` |
| `POST /api/auth/refresh` dengan token | `200`, gunakan token baru |
| `POST /api/auth/logout`, lalu gunakan token lama pada `/api/auth/me` | `200`, lalu `401` |
| `GET /api/media` dan `GET /api/media/{id}` yang ada | `200` |
| Koleksi tanpa token / dengan token | `401` / `200` |
| Tambah dan hapus media dari koleksi dengan token | `201` / `200` |
| Creator Studio tanpa token / memakai akun user | `401` / `403` |
| Creator membuat, mengubah, dan menghapus media miliknya | `201`, `200`, `200` |
| Creator lain mengubah atau menghapus media tersebut | `403` |
| Upload file dengan tipe tidak didukung atau lebih dari 50 MB | `422` |

Untuk CRUD Creator Studio, buat satu media dengan akun creator terlebih dahulu dan pakai ID responsnya untuk tes detail publik, koleksi, update, dan delete. Pilih file lokal pada field `file` saat menguji upload.

## Catatan
- Migrasi tambahan hanya menambahkan kolom, tidak menghapus data Modul 4.
- `.env`, `vendor`, `node_modules`, dan `.git` tidak disertakan. Jangan membagikan `APP_KEY`, `JWT_SECRET`, atau password database.
- Jika sudah pernah membuat migrasi role/file sendiri, periksa agar tidak ada kolom ganda sebelum `php artisan migrate`.
