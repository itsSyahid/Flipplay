# FlipPlay API — Dokumentasi Endpoint

Base URL lokal: `http://127.0.0.1:8000/api`

| Method | Endpoint | Auth | Role | Deskripsi |
|---|---|---|---|---|
| POST | `/auth/register` | Tidak | Publik → user | Registrasi akun baru. Role publik otomatis `user`. |
| POST | `/auth/login` | Tidak | Publik | Login dan menerima `access_token` serta data user. |
| GET | `/auth/me` | Bearer | user/creator | Mengambil profil pengguna aktif. |
| POST | `/auth/refresh` | Bearer | user/creator | Memperbarui JWT. |
| POST | `/auth/logout` | Bearer | user/creator | Mengakhiri sesi token. |
| GET | `/media` | Tidak | Semua | Menampilkan katalog media publik (pagination). |
| GET | `/media/{id}` | Tidak | Semua | Detail media berdasarkan ID. |
| GET | `/my/collection` | Bearer | user/creator | Menampilkan koleksi pengguna. |
| POST | `/my/collection/{media}` | Bearer | user/creator | Menambahkan media ke koleksi. |
| DELETE | `/my/collection/{media}` | Bearer | user/creator | Menghapus media dari koleksi. |
| GET | `/creator/studio/media` | Bearer | creator | Menampilkan media milik creator aktif. |
| POST | `/creator/studio/media` | Bearer | creator | Membuat media baru; mendukung upload `file` via multipart/form-data. |
| PATCH/PUT | `/creator/studio/media/{id}` | Bearer | creator pemilik | Mengubah data media milik sendiri. |
| DELETE | `/creator/studio/media/{id}` | Bearer | creator pemilik | Menghapus media milik sendiri. |

## Header autentikasi

```http
Authorization: Bearer <access_token>
Accept: application/json
```

## Body upload media

Kirim `multipart/form-data` ke `POST /creator/studio/media` dengan field:

- `title` (wajib, string, unik)
- `type` (wajib: `anime`, `manga`, `drama`, `light_novel`)
- `genre` (opsional)
- `description` (opsional)
- `release_year` (opsional, integer 1900–2100)
- `file` (opsional; jpg/jpeg/png/webp/mp4/mov/pdf; maksimal 50 MB)

Respons media menyertakan `file_url` jika file berhasil disimpan. Frontend memakai URL tersebut untuk menampilkan cover.

## Status penting

- `200`: request berhasil.
- `201`: data berhasil dibuat.
- `401`: belum login, token tidak valid, atau kedaluwarsa.
- `403`: token valid tetapi role/pemilik tidak memiliki izin.
- `422`: validasi gagal; detail tersedia pada properti `errors` per field.
