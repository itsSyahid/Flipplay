# FlipPlay

**Platform media digital berbasis web — REST API dan Creator Studio.**

![Laravel](https://img.shields.io/badge/Laravel-0F172A?style=flat-square&logo=laravel) ![PHP](https://img.shields.io/badge/PHP-0F172A?style=flat-square&logo=php) ![MySQL](https://img.shields.io/badge/MySQL-0F172A?style=flat-square&logo=mysql) ![JavaScript](https://img.shields.io/badge/JavaScript-0F172A?style=flat-square&logo=javascript) ![JWT](https://img.shields.io/badge/Auth-JWT-2563EB?style=flat-square)

[Instalasi](#instalasi-dan-konfigurasi) · [Cara menjalankan](#cara-menjalankan-aplikasi) · [Fitur](#daftar-fitur-dan-cara-penggunaan) · [Pengujian API](#pengujian-api-menggunakan-postman)


## Deskripsi Proyek

FlipPlay merupakan aplikasi berbasis website yang dikembangkan selama Praktikum Pemrograman Web. Aplikasi ini menyediakan platform untuk melihat dan mengelola konten digital melalui integrasi frontend dan backend.

FlipPlay menggunakan Laravel sebagai backend REST API, MySQL sebagai database, serta HTML, CSS, dan JavaScript sebagai frontend. Aplikasi ini memiliki sistem autentikasi menggunakan JWT (JSON Web Token) dan pembagian hak akses berdasarkan role pengguna, yaitu `user` dan `creator`.

Pengguna dengan role `user` dapat mengakses konten yang tersedia, sedangkan pengguna dengan role `creator` dapat mengelola konten melalui Creator Studio.

## Teknologi yang Digunakan

- PHP
- Laravel
- MySQL
- HTML
- CSS
- JavaScript
- REST API
- JWT (JSON Web Token)
- Composer
- Postman
- Git dan GitHub

## Instalasi dan Konfigurasi

### 1. Persyaratan Sistem

Pastikan perangkat sudah terpasang:

- PHP
- Composer
- MySQL atau Laragon
- Visual Studio Code
- Git
- Browser
- Ekstensi Live Server pada Visual Studio Code

### 2. Clone Repository

Buka terminal, kemudian jalankan perintah berikut:

```bash
git clone https://github.com/SyahidSTWakew/Flipplay.git
cd Flipplay
```

Jalankan perintah backend dari folder root repository. Folder `frontend/` berada di dalamnya.

### 3. Instalasi Dependency

Jalankan perintah berikut untuk menginstal seluruh dependency Laravel:

```bash
composer install
```

### 4. Konfigurasi Environment

Buat file `.env` di root proyek. Jika tersedia pada salinan lokal, gunakan `.env.example` sebagai template; jika tidak, buat `.env` baru dengan contoh konfigurasi berikut. Sesuaikan pengaturan database dengan lingkungan lokal:

```env
APP_NAME=FlipPlay
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fliplay-api6
DB_USERNAME=root
DB_PASSWORD=

JWT_SECRET=
```

Buat database bernama `fliplay-api6` melalui phpMyAdmin, HeidiSQL, atau aplikasi pengelola MySQL lainnya.

Konfigurasi tersebut merupakan contoh penggunaan MySQL pada lingkungan lokal. Username dan password disesuaikan dengan konfigurasi perangkat masing-masing.

### 5. Generate Application Key dan JWT Secret

Jalankan perintah berikut:

```bash
php artisan key:generate
php artisan jwt:secret
```

Perintah tersebut digunakan untuk membuat application key Laravel dan secret key JWT.

### 6. Migrasi dan Seeder Database

Jalankan perintah berikut:

```bash
php artisan migrate --seed
```

Perintah tersebut digunakan untuk membuat tabel database berdasarkan migration dan mengisi data awal berdasarkan seeder yang tersedia.

### 7. Membuat Storage Link

Jalankan perintah berikut:

```bash
php artisan storage:link
```

Storage link digunakan agar file yang tersimpan pada Laravel dapat diakses melalui folder `public/storage`.

Apabila storage link sudah tersedia, langkah ini tidak perlu diulang.

## Cara Menjalankan Aplikasi

### 1. Menjalankan Backend

Pastikan MySQL pada Laragon sudah berjalan, kemudian buka terminal pada folder backend dan jalankan:

```bash
php artisan serve
```

Backend dapat diakses melalui:

```text
http://127.0.0.1:8000
```

Base URL API:

```text
http://127.0.0.1:8000/api
```

### 2. Menjalankan Frontend

1. Buka folder frontend pada project.
2. Buka file `index.html`.
3. Klik kanan dan pilih `Open with Live Server`.
4. Pastikan konfigurasi Base URL pada `config.js` mengarah ke:

```javascript
const API_BASE_URL = "http://127.0.0.1:8000/api";
```

5. Buka alamat frontend yang diberikan oleh Live Server melalui browser.

Backend dan frontend harus dijalankan secara bersamaan agar integrasi API dapat digunakan.

## Daftar Fitur dan Cara Penggunaan

### 1. Menampilkan Daftar Konten

Fitur ini digunakan untuk menampilkan daftar konten yang tersedia pada aplikasi FlipPlay.

Cara penggunaan:

1. Buka halaman utama FlipPlay.
2. Aplikasi akan mengambil data dari REST API menggunakan metode `GET`.
3. Daftar konten akan ditampilkan pada halaman utama.

### 2. Register

Fitur register digunakan untuk mendaftarkan akun pengguna baru.

Cara penggunaan:

1. Buka halaman register.
2. Masukkan nama pengguna.
3. Masukkan email.
4. Masukkan password.
5. Klik tombol register.
6. Apabila data valid, akun baru akan dibuat dengan role `user`.

### 3. Login

Fitur login digunakan untuk melakukan autentikasi pengguna.

Cara penggunaan:

1. Buka halaman login.
2. Masukkan email dan password.
3. Klik tombol login.
4. Backend akan memverifikasi data pengguna.
5. Apabila login berhasil, backend akan memberikan JWT token.
6. Token digunakan untuk mengakses fitur yang membutuhkan autentikasi.

### 4. Role dan Hak Akses

FlipPlay memiliki dua role pengguna:

| Role | Hak Akses |
| --- | --- |
| User | Mengakses dan melihat konten yang tersedia. |
| Creator | Mengakses konten dan mengelola konten melalui Creator Studio. |

Pembatasan akses dilakukan berdasarkan role pengguna. Creator Studio hanya dapat diakses oleh pengguna yang memiliki role `creator`.

### 5. Creator Studio

Creator Studio merupakan halaman khusus creator untuk mengelola konten.

Cara penggunaan:

1. Login menggunakan akun creator.
2. Pilih menu Creator Studio.
3. Buka halaman pengelolaan konten.
4. Gunakan fitur yang tersedia untuk menambahkan atau menghapus konten.

### 6. Menambahkan Konten

Fitur ini digunakan creator untuk menambahkan konten baru.

Cara penggunaan:

1. Login sebagai creator.
2. Buka Creator Studio.
3. Isi data konten pada form yang tersedia.
4. Pilih gambar cover.
5. Klik tombol tambah konten.
6. Frontend akan mengirimkan data ke backend menggunakan metode `POST`.
7. Apabila berhasil, konten baru akan ditampilkan.

### 7. Upload Gambar Cover

Fitur upload digunakan untuk mengunggah gambar cover konten ke backend.

Cara penggunaan:

1. Buka form tambah konten.
2. Pilih file gambar dari perangkat.
3. Lengkapi data konten.
4. Klik tombol tambah konten.
5. Frontend akan mengirimkan data dan file menggunakan `FormData`.
6. Gambar yang berhasil disimpan dapat ditampilkan melalui URL file.

### 8. Menghapus Konten

Fitur ini digunakan creator untuk menghapus konten yang sudah tersedia.

Cara penggunaan:

1. Login sebagai creator.
2. Buka Creator Studio.
3. Pilih konten yang ingin dihapus.
4. Klik tombol delete.
5. Frontend akan mengirimkan request menggunakan metode `DELETE`.
6. Konten yang berhasil dihapus tidak lagi ditampilkan pada daftar.

### 9. Logout

Fitur logout digunakan untuk mengakhiri sesi autentikasi pengguna.

Cara penggunaan:

1. Klik tombol logout.
2. Frontend akan mengirimkan request logout ke backend.
3. Token autentikasi yang tersimpan pada browser akan dihapus.
4. Pengguna harus login kembali untuk mengakses fitur yang membutuhkan autentikasi.

### 10. Loading dan Error Handling

Aplikasi menggunakan loading state dan error handling untuk memberikan informasi kepada pengguna ketika proses pengambilan atau pengiriman data berlangsung.

Fungsi loading dan error handling:

- Menampilkan informasi ketika proses request sedang berlangsung.
- Menonaktifkan tombol submit selama proses pengiriman data.
- Menampilkan pesan apabila terjadi kesalahan.
- Menampilkan error validasi pada form.
- Menangani kesalahan autentikasi dan hak akses.

## Integrasi Frontend dan Backend

Frontend FlipPlay berkomunikasi dengan backend Laravel melalui REST API.

Alur kerja aplikasi:

1. Pengguna melakukan interaksi melalui frontend.
2. Frontend mengirimkan HTTP request ke backend menggunakan JavaScript `fetch`.
3. Backend memproses request melalui route, middleware, dan controller.
4. Backend mengolah data menggunakan model dan database MySQL.
5. Backend memberikan response dalam format JSON.
6. Frontend menerima response dan menampilkan hasil kepada pengguna.

Untuk request yang membutuhkan autentikasi, JWT token dikirim melalui header:

```text
Authorization: Bearer <token>
```

### HTTP Method yang Digunakan

| Method | Fungsi |
| --- | --- |
| GET | Mengambil atau menampilkan data. |
| POST | Mengirim atau menambahkan data. |
| PATCH | Memperbarui sebagian data. |
| DELETE | Menghapus data. |

### HTTP Status Code

| Status Code | Keterangan |
| --- | --- |
| 200 | Request berhasil. |
| 201 | Data berhasil dibuat. |
| 401 | Pengguna belum terautentikasi atau token tidak valid. |
| 403 | Pengguna tidak memiliki izin akses. |
| 404 | Data atau endpoint tidak ditemukan. |
| 422 | Data tidak memenuhi validasi. |
| 500 | Terjadi kesalahan pada server. |

## Pengujian API Menggunakan Postman

Postman digunakan untuk menguji endpoint REST API secara langsung tanpa harus melalui antarmuka frontend.

Langkah pengujian:

1. Jalankan backend Laravel menggunakan `php artisan serve`.
2. Buka aplikasi Postman.
3. Import Postman Collection yang tersedia pada project.
4. Sesuaikan Base URL API.
5. Jalankan request yang ingin diuji.
6. Untuk endpoint yang membutuhkan autentikasi, masukkan JWT token pada Authorization dengan tipe Bearer Token.
7. Periksa status code dan response yang diberikan oleh backend.

Pengujian API dilakukan untuk memastikan endpoint dapat menerima request, memproses data, dan memberikan response sesuai fungsinya.

## Dokumentasi Project

File dokumentasi yang digunakan dalam pengembangan aplikasi:

- `README.md` — Menjelaskan deskripsi, instalasi, konfigurasi, fitur, dan cara menjalankan aplikasi.
- `.env` (lokal, jangan commit) — Konfigurasi environment; contoh tersedia di bagian instalasi.
- [Dokumentasi](docs/) — Dokumen pendukung proyek.
- [Postman Collection](postman/) — Kumpulan request untuk pengujian REST API.

## Keamanan Konfigurasi

Konfigurasi sensitif seperti kredensial database, application key, dan JWT secret disimpan pada file `.env` dan tidak ditulis secara langsung pada source code.

File `.env` tidak disarankan untuk diunggah ke repository GitHub.

## Pengembangan Selanjutnya

FlipPlay merupakan project yang dikembangkan secara bertahap berdasarkan materi Praktikum Pemrograman Web Modul 1–6.

Pengembangan selanjutnya dilakukan dengan melanjutkan struktur dan fitur yang telah tersedia sesuai kebutuhan pengembangan aplikasi.
