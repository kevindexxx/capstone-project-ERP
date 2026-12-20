**PRODUCT REQUIREMENTS DOCUMENT (PRD)**

**Sistem Manajemen Pesanan & Pencatatan Penjualan Sevenluck Apparel**

Revised Draft – Version 1.1

November 2026

**SEVENLUCK ERP**

**Order Management & Sales Management System**

Capstone Project Asah 2026 – Dicoding & GoTo

| **Atribut Dokumen**     | **Detail**                                                          |
|-------------------------|---------------------------------------------------------------------|
| Nama Produk             | Sistem Manajemen Pesanan dan Pencatatan Penjualan Sevenluck Apparel |
| ID Tim Capstone         | A26-CS180                                                           |
| Mitra UMKM              | Sevenluck Apparel                                                   |
| Bidang Usaha            | Jasa Sablon dan Fashion                                             |
| PIC UMKM                | Achmad Adelard Aflah Afi Putra                                      |
| AI Full-Stack Developer | Kevin Firmansyah, Agung Sedayu                                      |
| Data Science Specialist | Syawailie Syaf Anhar, Muhadzdzib Luthfi Hadid                       |
| Next-Gen AI Engineer    | Nabilah Anindya Paramesti, Gathan Yandino Putra Suwandik            |
| Target Rilis MVP        | 4 minggu (20 November–11 Desember 2026)                             |
| Fokus Dokumen           | Spesifikasi Produk dan Teknis Learning Path AI Full-Stack Developer |
| Status                  | Draft revisi untuk finalisasi tim                                   |

**Keterangan revisi dokumen**

Dokumen ini disusun kembali berdasarkan PRD awal yang kamu buat. Penanda berikut digunakan untuk menunjukkan perubahan.

| **Penanda**            | **Keterangan**                                                                              |
|------------------------|---------------------------------------------------------------------------------------------|
| **\[DIPERTAHANKAN\]**  | Bagian dari PRD lama yang sudah sesuai dan tetap digunakan.                                 |
| **\[REVISI\]**         | Bagian dari PRD lama yang diperbaiki, diperjelas, atau disesuaikan.                         |
| **\[TAMBAHAN\]**       | Bagian baru yang sebelumnya belum dicantumkan secara memadai.                               |
| **\[KONFIRMASI PIC\]** | Ketentuan bisnis yang perlu dikonfirmasi kepada pihak Sevenluck Apparel sebelum ditetapkan. |

Penanda revisi ini hanya untuk memudahkan proses pemeriksaan. Setelah seluruh keputusan disepakati, penanda dapat dihapus dari dokumen final yang akan dikumpulkan.

**1. Latar Belakang & Tujuan Produk**

**1.1 Pernyataan Masalah (Problem Statement)**

**\[DIPERTAHANKAN – PENYEMPURNAAN REDAKSI\]**

Sevenluck Apparel merupakan UMKM yang bergerak di bidang jasa sablon dan fashion yang telah beroperasi sejak tahun 2020. Usaha ini melayani pemesanan pakaian dalam jumlah satuan maupun lusinan, seperti kaos polos, kaos sablon, polo, jaket, hoodie, varsity, dan berbagai jenis pakaian lainnya.

Sevenluck Apparel melayani pelanggan dari segmen Business to Consumer (B2C) dan Business to Business (B2B), seperti perusahaan, sekolah, komunitas, organisasi, penyelenggara acara, UMKM, hotel, restoran, serta instansi pemerintah.

Dalam menjalankan kegiatan operasionalnya, pesanan pelanggan diterima melalui beberapa kanal komunikasi, terutama WhatsApp Business, media sosial, marketplace, dan pelanggan yang datang langsung ke toko. Namun, proses pencatatan dan pengelolaan pesanan masih dilakukan secara manual menggunakan beberapa media terpisah, seperti papan tulis, grup WhatsApp internal, spreadsheet, serta aplikasi pembuat invoice yang digunakan secara terpisah.

Berdasarkan hasil wawancara dengan PIC Sevenluck Apparel, kondisi tersebut meningkatkan risiko informasi pesanan tidak tercatat atau terlambat ditindaklanjuti. Salah satu kejadian yang pernah terjadi adalah ketika tiga pelanggan menghubungi Sevenluck Apparel melalui WhatsApp Business untuk melakukan pemesanan dalam waktu yang berdekatan. Dari ketiga pesanan tersebut, hanya dua pesanan yang ditangani, sedangkan satu pesanan lainnya terlewat hingga pelanggan menyampaikan keluhan.

Selain pengelolaan pesanan, pencatatan pembayaran uang muka atau Down Payment (DP), pelunasan, pembuatan invoice, dan rekapitulasi penjualan juga masih memerlukan proses manual. Hal tersebut menyebabkan PIC membutuhkan waktu tambahan untuk memeriksa informasi pesanan dan transaksi satu per satu.

Berdasarkan permasalahan tersebut, diperlukan sebuah sistem terpusat yang dapat membantu Sevenluck Apparel dalam melakukan pencatatan pesanan, pemantauan status pengerjaan, pengelolaan pembayaran, pembuatan invoice, dan pemantauan performa penjualan secara lebih terstruktur.

Template Interview dan Use Case UMKM Sevenluck Apparel - A26-CS180.pdf

**1.2 Pengguna Target (Target User)**

**\[DIPERTAHANKAN\]**

Sistem ditujukan kepada pihak internal Sevenluck Apparel yang terlibat dalam kegiatan pengelolaan pesanan dan pencatatan penjualan.

**A. Pengguna Utama – PIC / Pengelola Pesanan**

PIC atau pengelola pesanan merupakan pengguna utama yang bertanggung jawab terhadap kegiatan operasional, meliputi:

- Mencatat pesanan pelanggan yang diterima melalui berbagai kanal.

- Memasukkan informasi pelanggan dan rincian produk.

- Memantau status pengerjaan pesanan.

- Mencatat pembayaran DP dan pelunasan.

- Memeriksa status pembayaran pelanggan.

- Membuat dan mencetak invoice.

- Mencari informasi riwayat pesanan.

- Memantau ringkasan penjualan melalui dashboard.

**B. Pengguna Sekunder – Staf Operasional**

Staf operasional merupakan pengguna internal yang membantu pengelolaan kegiatan operasional Sevenluck Apparel, seperti:

- Melihat daftar pesanan.

- Memeriksa rincian pesanan.

- Memantau antrean pengerjaan.

- Memperbarui status pengerjaan sesuai tanggung jawabnya.

- Membantu pemeriksaan informasi transaksi.

**Catatan:** Untuk MVP, sistem diprioritaskan kepada PIC atau satu pengguna administratif. Pengaturan role dan permission yang kompleks belum menjadi kebutuhan utama apabila belum dikonfirmasi oleh pihak UMKM.

**1.3 Tujuan Bisnis & Validasi MVP**

**\[DIPERTAHANKAN – DIPERJELAS\]**

Pengembangan aplikasi memiliki tujuan sebagai berikut:

1.  **Sentralisasi Pencatatan Pesanan**

Menyediakan satu aplikasi web untuk menyimpan dan mengelola seluruh informasi pesanan yang diterima Sevenluck Apparel.

2.  **Pemantauan Status Pesanan**

Membantu PIC memeriksa perkembangan pesanan mulai dari Baru, Diproses, hingga Selesai.

3.  **Pencatatan Transaksi Penjualan**

Mempermudah pencatatan pembayaran DP dan pelunasan serta menampilkan sisa pembayaran pelanggan secara konsisten.

4.  **Digitalisasi Invoice**

Mempermudah pembuatan invoice berdasarkan informasi pesanan dan pembayaran yang telah tersimpan.

5.  **Visualisasi Performa Penjualan**

Menampilkan informasi penjualan berdasarkan data historis yang telah diperiksa dan transaksi baru yang tercatat di sistem.

6.  **Integrasi Generative AI**

Menyediakan fitur tambahan yang membantu PIC mengekstrak informasi pesanan dari teks percakapan WhatsApp menjadi data terstruktur.

7.  **Pengurangan Pekerjaan Manual**

Menyediakan proses pencarian dan pengelolaan informasi yang lebih mudah ditelusuri sehingga mengurangi kebutuhan pemeriksaan data dari beberapa media terpisah.

**1.4 Indikator Keberhasilan Produk (Success Metrics)**

**\[TAMBAHAN\]**

Keberhasilan MVP diukur berdasarkan fungsi sistem dan kesesuaiannya dengan kebutuhan operasional UMKM.

| **Indikator**          | **Kriteria Keberhasilan**                                                            |
|------------------------|--------------------------------------------------------------------------------------|
| Pencatatan pesanan     | Pesanan valid berhasil disimpan dan ditampilkan dalam daftar pesanan.                |
| Ketepatan data         | Informasi pesanan yang disimpan sesuai dengan input pengguna.                        |
| Monitoring pesanan     | PIC dapat melihat dan memperbarui status pengerjaan.                                 |
| Pencatatan pembayaran  | Setiap transaksi memiliki nominal, tanggal, dan status konfirmasi.                   |
| Perhitungan pembayaran | Total pembayaran dan sisa tagihan sesuai dengan transaksi terkonfirmasi.             |
| Pembuatan invoice      | Invoice dapat dihasilkan berdasarkan informasi pesanan.                              |
| Dashboard              | Informasi penjualan sesuai dengan sumber data yang digunakan.                        |
| Integrasi sistem       | Frontend, backend, dan database dapat berkomunikasi dengan baik.                     |
| Integrasi AI           | Hasil ekstraksi dapat diperiksa dan dikoreksi sebelum disimpan.                      |
| Pengalaman pengguna    | Pengguna memperoleh feedback ketika proses berhasil, gagal, atau sedang berlangsung. |

Target ini merupakan kriteria penerimaan MVP. Pengurangan keluhan pelanggan dan peningkatan produktivitas menjadi outcome bisnis yang perlu dievaluasi lebih lanjut bersama PIC setelah penggunaan sistem.

**2. Ruang Lingkup Produk (Product Scope)**

**2.1 In-Scope (Prioritas MVP – 4 Minggu)**

**\[DIPERTAHANKAN – PENYEMPURNAAN PRIORITAS\]**

Pengembangan MVP difokuskan pada fitur utama yang mendukung proses pencatatan dan pengelolaan pesanan Sevenluck Apparel.

**A. Core MVP – Wajib**

1.  **Formulir Pencatatan Pesanan**

    - Formulir pencatatan pesanan baru.

    - Informasi pelanggan dan kontak.

    - Informasi jenis produk dan rincian pesanan.

    - Jumlah dan harga produk.

    - Tanggal pesanan dan tenggat pengerjaan.

    - Validasi input pada frontend dan backend.

2.  **Dasbor Daftar Pesanan**

    - Menampilkan pesanan yang tersimpan.

    - Pencarian berdasarkan nomor pesanan atau nama pelanggan.

    - Filter berdasarkan status pengerjaan dan pembayaran.

    - Pengurutan berdasarkan tenggat pengerjaan.

    - Tampilan detail pesanan.

3.  **Pembaruan Status Pengerjaan**

    - Status Baru.

    - Status Diproses.

    - Status Selesai.

    - Penyimpanan riwayat perubahan status.

4.  **Pencatatan Transaksi Penjualan**

    - Pencatatan pembayaran DP.

    - Pencatatan pelunasan.

    - Pencatatan metode pembayaran.

    - Status verifikasi pembayaran.

    - Perhitungan total pembayaran terkonfirmasi dan sisa tagihan.

5.  **Pembuatan Invoice Sederhana**

    - Generate invoice berdasarkan pesanan.

    - Menampilkan rincian produk dan nominal.

    - Menampilkan informasi pembayaran.

    - Pratinjau invoice.

    - Mencetak invoice atau menyimpan sebagai PDF melalui browser.

6.  **Dashboard Visualisasi Penjualan**

    - Ringkasan jumlah pesanan.

    - Ringkasan nilai pesanan.

    - Ringkasan pembayaran terkonfirmasi.

    - Informasi sisa tagihan.

    - Grafik tren penjualan.

    - Distribusi status pesanan.

    - Integrasi data historis hasil pengolahan Data Science.

7.  **Kualitas Pengalaman Pengguna**

    - Antarmuka responsif.

    - Panduan penggunaan aplikasi.

    - Loading state.

    - Success notification.

    - Error notification.

    - Validasi dan pesan kesalahan yang jelas.

8.  **Kebutuhan Teknis**

    - Frontend dan backend dibangun secara terpisah.

    - Backend menggunakan Express.js.

    - Komunikasi melalui REST API.

    - Database menyimpan informasi secara persisten.

    - Backend menerapkan Joi schema validation.

    - Penanganan kesalahan aplikasi dan layanan eksternal.

    - Penggunaan Git dan GitHub.

    - Deployment aplikasi ke layanan hosting publik yang sesuai.

**B. Fitur Tambahan – Generative AI**

**\[DIPERTAHANKAN – DIPERJELAS STATUSNYA\]**

Fitur Generative AI dikembangkan sebagai fitur tambahan setelah seluruh kebutuhan Core MVP terpenuhi.

1.  **Ekstraksi Teks Pesanan WhatsApp**

PIC dapat menempelkan teks percakapan WhatsApp pelanggan untuk diproses oleh layanan Generative AI.

2.  **Structured Data Extraction**

AI mengekstrak informasi yang tersedia, seperti:

- Nama pelanggan.

- Nomor kontak jika tersedia.

- Jenis produk.

- Jumlah pesanan.

- Tenggat pengerjaan.

- Keterangan tambahan.

3.  **Draft Autofill Form**

Hasil ekstraksi digunakan untuk mengisi formulir pesanan sebagai draft yang dapat diperiksa dan diperbaiki oleh PIC.

4.  **AI Extraction History**

Sistem menyimpan riwayat hasil ekstraksi AI ke database sesuai kebijakan privasi dan kebutuhan audit.

5.  **Manual Fallback**

Apabila layanan AI mengalami kegagalan, PIC tetap dapat melakukan pencatatan pesanan menggunakan formulir manual.

**C. Out-of-Scope (Tidak Dikerjakan pada Fase MVP)**

**\[DIPERTAHANKAN\]**

Fitur berikut tidak termasuk dalam ruang lingkup pengembangan MVP:

- Integrasi langsung atau otomatis melalui WhatsApp Business API, chatbot, maupun webhook.

- Integrasi otomatis dengan media sosial dan marketplace.

- Integrasi payment gateway.

- Verifikasi mutasi rekening otomatis.

- Pengiriman invoice otomatis melalui WhatsApp atau email.

- Landing page publik atau katalog pemesanan mandiri.

- Manajemen inventaris bahan baku.

- Manajemen produksi secara menyeluruh.

- Manajemen supplier dan procurement.

- Sistem akuntansi dan pembukuan keuangan lengkap.

- Model prediksi penjualan atau permintaan jangka panjang.

- Penyimpanan informasi harga pemasok yang sensitif.

**2.2 Prioritas Pengembangan**

**\[TAMBAHAN\]**

| **Kode** | **Fitur**                    | **Prioritas** | **Status Scope**   |
|----------|------------------------------|---------------|--------------------|
| P1       | Form pencatatan pesanan      | Tinggi        | Wajib              |
| P1       | Daftar dan pencarian pesanan | Tinggi        | Wajib              |
| P1       | Pembaruan status pesanan     | Tinggi        | Wajib              |
| P1       | Pencatatan pembayaran        | Tinggi        | Wajib              |
| P1       | Perhitungan DP dan pelunasan | Tinggi        | Wajib              |
| P1       | Pembuatan invoice            | Tinggi        | Wajib              |
| P1       | Dashboard visualisasi        | Tinggi        | Wajib              |
| P1       | Integrasi data historis DS   | Tinggi        | Wajib              |
| P1       | Validasi dan error handling  | Tinggi        | Wajib              |
| P2       | AI Order Text Extraction     | Menengah      | Tambahan           |
| P2       | AI Extraction History        | Menengah      | Tambahan           |
| P3       | Inventory Management         | Rendah        | Future Development |
| P3       | Production Management        | Rendah        | Future Development |

**2.3 Batasan Implementasi**

**\[TAMBAHAN\]**

- Aplikasi ditujukan untuk penggunaan internal Sevenluck Apparel.

- Pencatatan pesanan tetap dilakukan oleh PIC, bukan secara otomatis mengambil percakapan WhatsApp.

- Sistem hanya mencatat pembayaran berdasarkan informasi yang dimasukkan dan dikonfirmasi pengguna.

- Aplikasi tidak terhubung dengan rekening bank untuk memeriksa pembayaran secara otomatis.

- Data historis digunakan sesuai izin dan batasan privasi yang diberikan UMKM.

- Fitur AI hanya memberikan rekomendasi hasil ekstraksi, bukan mengambil keputusan atau menyimpan pesanan secara otomatis.

- Sistem tidak menggantikan proses produksi, pencatatan akuntansi, maupun pengelolaan inventaris.

**3. Arsitektur Sistem & Tech Stack**

**3.1 Arsitektur Sistem (System Architecture)**

**\[DIPERTAHANKAN – DIREVISI\]**

Aplikasi Sevenluck Apparel dibangun menggunakan pendekatan *Decoupled Client-Server Architecture*. Frontend dan backend dikembangkan secara terpisah dan berkomunikasi melalui REST API menggunakan format JSON.

Backend berfungsi sebagai pusat pengelolaan business logic, validasi data, komunikasi database, serta integrasi dengan layanan Generative AI dan hasil pengolahan Data Science.

Terdapat tiga komponen utama dalam arsitektur sistem:

1.  **Frontend Application**

Menyediakan antarmuka bagi PIC untuk mengelola pesanan, transaksi, invoice, dan dashboard.

2.  **Backend API Server**

Mengelola request dari frontend, menjalankan business logic, melakukan validasi data, serta mengakses database.

3.  **Data & AI Integration Layer**

Menghubungkan sistem dengan hasil pengolahan Data Science dan layanan Generative AI melalui backend.

**3.1.1 Diagram Arsitektur**

**\[REVISI – pembagian tanggung jawab DS dan AE diperjelas\]**

USER / PIC SEVENLUCK

\|

v

BROWSER / MOBILE DEVICE

\|

HTTPS / JSON REQUEST

\|

v

+--------------------------------------------------+

\| FRONTEND APPLICATION \|

\| \|

\| React + Vite + JavaScript \|

\| Tailwind CSS \|

\| \|

\| - Order Form \|

\| - Order List & Status Management \|

\| - Payment Management \|

\| - Invoice Preview \|

\| - Sales Analytics Dashboard \|

\| - AI Draft Autofill \|

\| \|

\| HTTP Client: Axios \|

+-------------------------+------------------------+

\|

REST API /api/v1

\|

v

+--------------------------------------------------+

\| BACKEND API SERVER \|

\| \|

\| Node.js + Express \|

\| \|

\| - API Routes \|

\| - Controllers \|

\| - Business Services \|

\| - Joi Schema Validation \|

\| - Authentication Middleware \|

\| - Error Handling \|

\| - AI Service Integration \|

\| - Analytics Processing \|

+------------+-------------------+-----------------+

\| \|

v v

+----------------------+ +-------------------------+

\| DATABASE \| \| EXTERNAL AI SERVICE \|

\| \| \| \|

\| PostgreSQL / Neon \| \| Next-Gen AI Team \|

\| \| \| \|

\| - orders \| \| POST /extract-order \|

\| - order_items \| \| \|

\| - payments \| \| Text to Structured JSON \|

\| - users \| +-------------------------+

\| - historical_sales \|

\| - ai_extraction_logs \|

\| - order_status_history

+----------------------+

^

\|

+----------------------+

\| DATA SCIENCE OUTPUT \|

\| \|

\| Cleaned Dataset \|

\| EDA Results \|

\| Sales Analytics \|

\| Data Dictionary \|

\| \|

\| DS Team \|

+----------------------+

**Penjelasan integrasi:**

- Frontend hanya berkomunikasi dengan backend melalui Axios.

- Backend melakukan validasi menggunakan Joi sebelum memproses data.

- Backend membaca dan menyimpan data ke PostgreSQL.

- Backend mengakses layanan Generative AI melalui komunikasi server-to-server.

- Hasil pengolahan Data Science diserahkan dalam bentuk dataset terstruktur beserta dokumentasinya.

- Dataset historis diimpor ke PostgreSQL dan digunakan oleh backend untuk menyediakan endpoint analytics.

- Frontend menampilkan hasil analisis dan transaksi terbaru melalui dashboard.

**\[REVISI\] Keputusan arsitektur Data Science:** untuk MVP, tidak diperlukan layanan Data Science terpisah yang harus selalu aktif. Hasil pengolahan dapat diberikan sebagai dataset CSV yang telah divalidasi, kemudian diimpor ke tabel historical_sales. Backend menjadi penyedia endpoint analytics.

Keputusan ini menjaga arsitektur tetap sederhana dan mengurangi beban integrasi selama empat minggu.

**3.2 Pemilihan Tech Stack Detail**

**\[REVISI – semua alternatif teknologi ditetapkan menjadi satu pilihan\]**

Untuk menjaga konsistensi implementasi, tim menggunakan teknologi berikut.

| **Layer**              | **Teknologi Final**  | **Fungsi dan Alasan**                                                        |
|------------------------|----------------------|------------------------------------------------------------------------------|
| Frontend Framework     | React                | Membangun antarmuka SPA berbasis komponen.                                   |
| Programming Language   | JavaScript           | Menjaga konsistensi bahasa frontend dan backend.                             |
| Module Bundler         | Vite                 | Development server dan proses build frontend.                                |
| Styling                | Tailwind CSS         | Membuat desain responsif dan konsisten.                                      |
| UI Component           | shadcn/ui            | Menyediakan komponen antarmuka yang dapat dikustomisasi.                     |
| Icon Library           | Lucide React         | Menyediakan ikon konsisten.                                                  |
| HTTP Client            | Axios                | Komunikasi frontend dan backend.                                             |
| Form Handling          | React Hook Form      | Mengelola input dan state formulir.                                          |
| Server State           | TanStack Query       | Mengelola fetching, caching, dan sinkronisasi data API.                      |
| Data Visualization     | Recharts             | Menampilkan grafik penjualan dan statistik.                                  |
| Backend Runtime        | Node.js              | Menjalankan JavaScript pada sisi server.                                     |
| Backend Framework      | Express.js           | Membangun REST API.                                                          |
| Schema Validation      | Joi                  | Validasi request body dan query.                                             |
| Database               | PostgreSQL           | Menyimpan data relasional secara persisten.                                  |
| Database Hosting       | Neon                 | Menyediakan PostgreSQL cloud.                                                |
| Database Driver        | node-postgres (pg)   | Menghubungkan backend dengan PostgreSQL menggunakan query terparameterisasi. |
| API Testing            | Postman              | Menguji request, response, dan endpoint.                                     |
| API Documentation      | OpenAPI / Swagger    | Mendokumentasikan kontrak API.                                               |
| Version Control        | Git                  | Pengelolaan versi source code.                                               |
| Code Repository        | GitHub               | Kolaborasi dan penyimpanan kode.                                             |
| Frontend Deployment    | Vercel               | Hosting React Application.                                                   |
| Backend Deployment     | Vercel               | Hosting Express REST API (Serverless Function).                              |
| Environment Management | dotenv               | Mengelola konfigurasi environment backend.                                   |
| Password Hashing       | bcrypt               | Menyimpan password dalam bentuk hash.                                        |
| Token Authentication   | JSON Web Token (JWT) | Mengelola autentikasi endpoint internal.                                     |

**Catatan keputusan teknologi:**

1.  PostgreSQL dipilih karena struktur data pesanan, item, dan pembayaran memiliki relasi yang membutuhkan integritas data.

2.  pg dipilih sebagai database driver agar tim memiliki kontrol langsung terhadap query SQL dan transaksi database.

3.  Prisma tidak digunakan pada versi ini agar tidak ada dua pendekatan akses database yang bercampur. Jika tim nantinya memutuskan memakai Prisma, seluruh implementasi migration dan repository harus disesuaikan secara konsisten.

4.  React Hook Form digunakan untuk pengelolaan form di frontend, sedangkan Joi digunakan sebagai validasi utama di backend.

5.  TanStack Query digunakan untuk pengelolaan data dari API. React Context tidak diperlukan untuk menggantikan fungsinya.

6.  Pemilihan layanan deployment tetap perlu memperhatikan ketentuan dan ketersediaan free tier pada saat implementasi.

**3.3 Struktur Direktori Backend**

**\[TAMBAHAN\]**

Struktur direktori backend dirancang secara modular agar proses pengembangan dan pemeliharaan lebih mudah dilakukan.

sevenluck-backend/

│

├── src/

│ │

│ ├── config/

│ │ ├── database.js

│ │ └── environment.js

│ │

│ ├── routes/

│ │ ├── auth.routes.js

│ │ ├── orders.routes.js

│ │ ├── payments.routes.js

│ │ ├── invoices.routes.js

│ │ ├── analytics.routes.js

│ │ └── ai.routes.js

│ │

│ ├── controllers/

│ │ ├── auth.controller.js

│ │ ├── orders.controller.js

│ │ ├── payments.controller.js

│ │ ├── invoices.controller.js

│ │ ├── analytics.controller.js

│ │ └── ai.controller.js

│ │

│ ├── services/

│ │ ├── auth.service.js

│ │ ├── orders.service.js

│ │ ├── payments.service.js

│ │ ├── invoices.service.js

│ │ ├── analytics.service.js

│ │ └── ai.service.js

│ │

│ ├── repositories/

│ │ ├── orders.repository.js

│ │ ├── payments.repository.js

│ │ └── analytics.repository.js

│ │

│ ├── validators/

│ │ ├── auth.validator.js

│ │ ├── orders.validator.js

│ │ ├── payments.validator.js

│ │ └── ai.validator.js

│ │

│ ├── middlewares/

│ │ ├── auth.middleware.js

│ │ ├── validate.middleware.js

│ │ ├── error.middleware.js

│ │ └── notFound.middleware.js

│ │

│ ├── utils/

│ │ ├── response.js

│ │ └── generateOrderCode.js

│ │

│ ├── app.js

│ └── server.js

│

├── database/

│ ├── migrations/

│ └── seeds/

│

├── tests/

│

├── .env.example

├── .gitignore

└── package.json

**Tanggung jawab setiap folder:**

| **Folder**   | **Tanggung Jawab**                           |
|--------------|----------------------------------------------|
| config       | Konfigurasi database dan environment         |
| routes       | Mendefinisikan endpoint                      |
| controllers  | Mengelola request dan response               |
| services     | Menjalankan business logic                   |
| repositories | Mengelola query database                     |
| validators   | Menentukan schema validasi Joi               |
| middlewares  | Authentication, validasi, dan error handling |
| utils        | Fungsi bantuan yang dapat digunakan kembali  |
| database     | Migration dan seed data                      |
| tests        | Pengujian backend                            |

**3.4 Struktur Direktori Frontend**

**\[TAMBAHAN\]**

sevenluck-frontend/

│

├── public/

│

├── src/

│ │

│ ├── assets/

│ │

│ ├── components/

│ │ ├── ui/

│ │ ├── layout/

│ │ ├── tables/

│ │ ├── forms/

│ │ ├── charts/

│ │ └── shared/

│ │

│ ├── pages/

│ │ ├── Login/

│ │ ├── Dashboard/

│ │ ├── Orders/

│ │ ├── Payments/

│ │ ├── Invoices/

│ │ └── Analytics/

│ │

│ ├── services/

│ │ └── api.js

│ │

│ ├── hooks/

│ │

│ ├── contexts/

│ │

│ ├── routes/

│ │

│ ├── utils/

│ │

│ ├── App.jsx

│ └── main.jsx

│

├── .env.example

├── .gitignore

└── package.json

Implementasi frontend harus menggunakan reusable components agar komponen seperti Button, Input, Select, Modal, Table, Badge, dan Toast memiliki standar tampilan dan perilaku yang konsisten.

**4. Spesifikasi Fitur & Persyaratan Fungsional (Functional Requirements)**

Seluruh fitur dalam bagian ini menjadi acuan implementasi frontend dan backend. Setiap functional requirement memiliki deskripsi, data yang digunakan, business rules, dan acceptance criteria.

**4.1 FR-00: Authentication & Access Control**

\[TAMBAHAN\]

**Deskripsi:**

Sistem menyediakan mekanisme autentikasi untuk memastikan hanya pengguna internal yang memiliki akses dapat menggunakan aplikasi Sevenluck Apparel.

**Fungsionalitas:**

- Login menggunakan email dan password.

- Logout dari sistem.

- Validasi kredensial melalui backend.

- Proteksi halaman internal.

- Proteksi endpoint API yang membutuhkan autentikasi.

- Menyimpan password dalam bentuk hash menggunakan bcrypt.

**Aturan Bisnis:**

1.  Sistem tidak menyediakan registrasi publik.

2.  Akun pengguna disediakan atau dibuat melalui mekanisme administratif.

3.  Password tidak boleh disimpan dalam bentuk teks biasa.

4.  Token autentikasi harus memiliki masa berlaku.

5.  Endpoint internal tidak boleh mengandalkan proteksi frontend saja.

**Acceptance Criteria:**

- Pengguna dengan kredensial valid berhasil login.

- Pengguna dengan kredensial tidak valid ditolak.

- Pengguna yang belum terautentikasi tidak dapat mengakses halaman internal.

- Request ke endpoint yang dilindungi tanpa token mendapatkan HTTP 401.

- Pengguna dapat melakukan logout dan mengakhiri sesi akses.

**Endpoint terkait:**

POST /api/v1/auth/login

POST /api/v1/auth/logout

GET /api/v1/auth/me

**4.2 FR-01: Formulir Pencatatan Pesanan Baru**

\[DIPERTAHANKAN – DIPERBAIKI\]

**Deskripsi:**

PIC dapat mencatat pesanan baru yang diterima melalui WhatsApp Business, media sosial, marketplace, maupun pelanggan yang datang langsung ke toko ke dalam satu formulir terpusat.

**A. Input Data Pesanan**

| **Field**         | **Tipe Input** | **Validasi**          | **Keterangan**                                       |
|-------------------|----------------|-----------------------|------------------------------------------------------|
| Nama Pelanggan    | Text           | Wajib, 2–120 karakter | Nama individu atau instansi                          |
| Nomor Kontak      | Text           | Wajib, 8–20 karakter  | Nomor WhatsApp atau telepon                          |
| Segmen Pelanggan  | Select         | Opsional              | Pribadi, Perusahaan, Sekolah, Komunitas, EO, lainnya |
| Kanal Pemesanan   | Select         | Wajib                 | WhatsApp, media sosial, marketplace, offline         |
| Tanggal Pesanan   | Date           | Wajib                 | Default tanggal saat ini                             |
| Deadline          | Date           | Wajib                 | Tidak boleh sebelum tanggal pesanan                  |
| Metode Penyerahan | Select         | Wajib                 | Ambil offline atau ekspedisi                         |
| Catatan Umum      | Textarea       | Opsional              | Informasi tambahan pesanan                           |

**B. Rincian Item Pesanan**

Satu pesanan dapat berisi satu atau lebih item produk.

| **Field**      | **Tipe Input** | **Validasi**       | **Keterangan**                                                 |
|----------------|----------------|--------------------|----------------------------------------------------------------|
| Jenis Produk   | Select         | Wajib              | Kaos polos, kaos sablon, polo, jaket, hoodie, varsity, lainnya |
| Sumber Bahan   | Select         | Wajib              | Bahan Sevenluck atau bahan pelanggan                           |
| Jumlah         | Number         | Integer, minimal 1 | Jumlah produk                                                  |
| Harga Satuan   | Number         | Tidak negatif      | Harga per produk                                               |
| Warna          | Text           | Opsional           | Warna pakaian                                                  |
| Rincian Ukuran | Dynamic Input  | Opsional           | S, M, L, XL, dan lainnya                                       |
| Catatan Sablon | Textarea       | Opsional           | Spesifikasi sablon atau desain                                 |

**C. Perhitungan Total Pesanan**

**\[REVISI – RUMUS DILENGKAPI\]**

Total harga setiap item dihitung menggunakan rumus:

\\ Subtotal_i = Quantity_i \times UnitPrice_i \\

Total seluruh pesanan:

\\ TotalAmount = \sum\_{i=1}^{n} Subtotal_i \\

Contoh:

| **Produk**  | **Quantity** | **Harga Satuan** | **Subtotal**    |
|-------------|--------------|------------------|-----------------|
| Kaos Sablon | 20           | Rp100.000        | Rp2.000.000     |
| Hoodie      | 5            | Rp200.000        | Rp1.000.000     |
| **Total**   | **25**       |                  | **Rp3.000.000** |

Perhitungan dilakukan melalui frontend untuk memberikan informasi langsung kepada pengguna, kemudian dihitung ulang atau diverifikasi oleh backend sebelum disimpan.

Frontend tidak boleh menjadi satu-satunya sumber perhitungan harga.

**D. Aturan Bisnis**

1.  Setiap pesanan harus memiliki minimal satu item.

2.  Setiap pesanan mendapatkan nomor unik (order_code).

3.  Status awal pesanan adalah Baru.

4.  Total harga dihitung dari seluruh subtotal item.

5.  Quantity harus berupa bilangan bulat positif.

6.  Harga satuan tidak boleh negatif.

7.  Deadline tidak boleh lebih awal daripada tanggal pesanan.

8.  Informasi yang berasal dari AI hanya boleh digunakan sebagai draft yang diperiksa pengguna.

9.  Pesanan baru tidak otomatis dianggap sudah memiliki pembayaran.

10. Pengguna harus mendapatkan konfirmasi ketika pesanan berhasil dibuat.

**E. Acceptance Criteria**

- Pengguna dapat mengisi seluruh informasi pesanan yang wajib.

- Pengguna dapat menambahkan beberapa item produk ke satu pesanan.

- Total harga dihitung secara otomatis.

- Input yang tidak valid mendapatkan pesan kesalahan yang jelas.

- Backend memvalidasi kembali seluruh data menggunakan Joi.

- Backend menolak data yang tidak valid sebelum menyimpan ke database.

- Pesanan berhasil tersimpan secara persisten.

- Nomor pesanan yang dihasilkan bersifat unik.

- Sistem menampilkan indikator loading ketika proses penyimpanan berlangsung.

- Sistem menampilkan notifikasi keberhasilan atau kegagalan.

Contoh error response:

{

"status": "error",

"code": "VALIDATION_ERROR",

"message": "Data pesanan tidak valid.",

"errors": \[

{

"field": "deadline_date",

"message": "Deadline tidak boleh lebih awal dari tanggal pesanan."

}

\]

}

**4.3 FR-02: Dasbor Daftar Pesanan, Pencarian, Filter & Pembaruan Status**

\[DIPERTAHANKAN – DIPERLUAS\]

**Deskripsi:**

Sistem menampilkan seluruh pesanan yang telah disimpan dalam database. PIC dapat melakukan pencarian, penyaringan, pengurutan, serta memperbarui status pengerjaan pesanan.

**A. Informasi Daftar Pesanan**

| **Informasi**  | **Keterangan**                      |
|----------------|-------------------------------------|
| Order Code     | Nomor unik pesanan                  |
| Customer Name  | Nama pelanggan                      |
| Contact        | Nomor kontak pelanggan              |
| Product        | Jenis produk                        |
| Quantity       | Total jumlah produk                 |
| Order Date     | Tanggal pesanan                     |
| Deadline       | Tenggat pengerjaan                  |
| Total Amount   | Total harga pesanan                 |
| Payment Status | Status pembayaran hasil perhitungan |
| Work Status    | Status pengerjaan                   |
| Action         | Detail dan pembaruan pesanan        |

**B. Fitur Interaksi**

1.  **Search**

Pencarian berdasarkan:

- Nomor pesanan.

- Nama pelanggan.

- Nomor kontak.

2.  **Filter**

Filter berdasarkan:

- Status pengerjaan.

- Status pembayaran.

- Kanal pemesanan.

- Rentang tanggal pesanan.

- Rentang tenggat pengerjaan.

3.  **Sorting**

Pengurutan berdasarkan:

- Tanggal pesanan terbaru.

- Tenggat pengerjaan terdekat.

- Total harga pesanan.

4.  **Detail Pesanan**

Menampilkan seluruh informasi pesanan, rincian item, pembayaran, dan riwayat perubahan status.

5.  **Pembaruan Status**

PIC dapat memperbarui status pengerjaan dari halaman detail maupun daftar pesanan.

**C. Status Pengerjaan Pesanan**

**\[DIPERTAHANKAN – ATURAN TRANSISI DITAMBAHKAN\]**

Sistem menggunakan tiga status utama sesuai Project Plan:

| **Status** | **Definisi**                                                |
|------------|-------------------------------------------------------------|
| Baru       | Pesanan sudah dicatat dan belum memasuki proses pengerjaan. |
| Diproses   | Pesanan sedang dikerjakan oleh pihak operasional.           |
| Selesai    | Proses pengerjaan pesanan sudah diselesaikan.               |

Alur perubahan status:

BARU

\|

v

DIPROSES

\|

v

SELESAI

Transisi dilakukan secara berurutan. Perubahan status yang tidak sesuai aturan harus ditolak oleh backend.

Koreksi status yang sudah terlanjur diperbarui harus dilakukan melalui tindakan administratif yang tercatat dalam riwayat perubahan, bukan dengan mengubah data secara diam-diam.

**D. Aturan Pembayaran Sebelum Pengerjaan**

**\[REVISI – PERLU KONFIRMASI PIC\]**

Berdasarkan hasil wawancara, Sevenluck Apparel biasanya meminta DP minimal 50% sebelum pesanan diproses.

Maka, rancangan aturan sistem adalah:

- Jika pembayaran DP terkonfirmasi sudah mencapai minimal 50% dari total pesanan, pesanan memenuhi persyaratan pembayaran awal.

- Jika DP belum mencapai 50%, sistem menampilkan peringatan dan belum mengizinkan perubahan status menjadi Diproses.

- Pembayaran berstatus Pending tidak dihitung sebagai DP terkonfirmasi.

- Apabila terdapat kondisi khusus yang disetujui PIC, pengecualian harus dilakukan melalui proses yang memiliki catatan.

**Catatan:** aturan pemblokiran status ini perlu dikonfirmasi kepada PIC. Informasi wawancara menyatakan ketentuan DP minimum 50%, tetapi implementasi validasi keras perlu disepakati terlebih dahulu.

**E. Riwayat Perubahan Status**

**\[TAMBAHAN\]**

Setiap pembaruan status disimpan dengan informasi:

- Order ID.

- Status sebelumnya.

- Status baru.

- Pengguna yang melakukan perubahan.

- Waktu perubahan.

- Catatan perubahan jika diperlukan.

Riwayat ini diperlukan untuk membantu PIC menelusuri perkembangan setiap pesanan.

**F. Acceptance Criteria**

- Sistem menampilkan seluruh pesanan yang tersimpan.

- Pencarian berdasarkan nama pelanggan dan nomor pesanan berjalan.

- Filter menampilkan data yang sesuai.

- Pengguna dapat membuka detail pesanan.

- Pembaruan status tersimpan ke PostgreSQL.

- Riwayat perubahan status tersimpan.

- Status tetap konsisten setelah halaman dimuat ulang.

- Sistem menampilkan peringatan untuk pesanan yang belum memenuhi syarat DP.

- Transisi status yang tidak sesuai aturan ditolak backend.

**4.4 FR-03: Pencatatan Transaksi Penjualan & Status Pembayaran**

\[REVISI – PERBAIKAN LOGIKA KEUANGAN\]

**Deskripsi:**

Sistem menyediakan fitur pencatatan pembayaran untuk setiap pesanan sehingga pembayaran DP maupun pelunasan dapat dicatat, diverifikasi, dan ditelusuri.

**A. Informasi Pembayaran**

| **Field**      | **Tipe**    | **Keterangan**                      |
|----------------|-------------|-------------------------------------|
| Payment ID     | Integer     | Identitas transaksi                 |
| Order ID       | Foreign Key | Pesanan terkait                     |
| Payment Date   | Date        | Tanggal pembayaran                  |
| Payment Type   | Select      | DP, Pelunasan, atau Lainnya         |
| Amount         | Decimal     | Nominal pembayaran                  |
| Payment Method | Select      | Transfer, Cash, atau metode lainnya |
| Payment Status | Select      | Pending, Confirmed, Rejected        |
| Notes          | Textarea    | Keterangan tambahan                 |

**B. Status Pembayaran Transaksi**

**\[REVISI\]**

Status pembayaran individual dibedakan dari status pembayaran keseluruhan pesanan.

| **Payment Status** | **Definisi**                                        |
|--------------------|-----------------------------------------------------|
| Pending            | Pembayaran dicatat tetapi belum dikonfirmasi.       |
| Confirmed          | Pembayaran telah diperiksa dan dinyatakan diterima. |
| Rejected           | Pembayaran ditolak atau tidak valid.                |

Status tersebut digunakan untuk setiap transaksi pembayaran.

**C. Status Pembayaran Pesanan**

Status pembayaran pesanan dihitung berdasarkan akumulasi pembayaran dengan status Confirmed.

| **Status Pesanan** | **Aturan**                                                |
|--------------------|-----------------------------------------------------------|
| Belum Bayar        | Belum ada pembayaran yang terkonfirmasi.                  |
| DP                 | Sudah ada pembayaran terkonfirmasi, tetapi belum lunas.   |
| Lunas              | Total pembayaran terkonfirmasi sama dengan total pesanan. |

**\[REVISI PENTING\]**

Status Belum Terkonfirmasi tidak lagi digunakan sebagai status agregat pesanan. Status tersebut digantikan dengan status transaksi individual Pending.

Dengan demikian, satu pesanan dapat mempunyai status pembayaran Belum Bayar sekaligus memiliki transaksi berstatus Pending, tanpa membuat perhitungan keuangan menjadi keliru.

**D. Perhitungan Pembayaran**

Total pembayaran terkonfirmasi:

\\ TotalPaid = \sum ConfirmedPayments \\

Sisa tagihan:

\\ Outstanding = TotalAmount - TotalPaid \\

Status pembayaran:

IF TotalPaid = 0

PAYMENT STATUS = BELUM BAYAR

ELSE IF TotalPaid \< TotalAmount

PAYMENT STATUS = DP

ELSE IF TotalPaid = TotalAmount

PAYMENT STATUS = LUNAS

Untuk MVP, pembayaran yang melebihi total tagihan ditolak agar tidak menghasilkan saldo negatif atau kelebihan pembayaran yang belum mempunyai aturan bisnis.

**E. Contoh Simulasi Pembayaran**

| **Komponen**                   | **Nominal** |
|--------------------------------|-------------|
| Total pesanan                  | Rp2.000.000 |
| Pembayaran DP                  | Rp1.000.000 |
| Pelunasan                      | Rp1.000.000 |
| Total pembayaran terkonfirmasi | Rp2.000.000 |
| Sisa tagihan                   | Rp0         |
| Status pembayaran              | Lunas       |

Pembayaran yang masih berstatus Pending tidak dimasukkan ke dalam perhitungan TotalPaid.

**F. Aturan Bisnis**

1.  Satu pesanan dapat memiliki beberapa transaksi pembayaran.

2.  Setiap transaksi harus terhubung dengan satu pesanan.

3.  Nominal pembayaran harus lebih besar dari nol.

4.  Transaksi yang belum terkonfirmasi tidak dihitung sebagai uang diterima.

5.  Sistem menolak pembayaran yang melebihi sisa tagihan.

6.  Status pembayaran pesanan dihitung berdasarkan pembayaran terkonfirmasi.

7.  Pembaruan status transaksi harus tersimpan secara konsisten.

8.  Perhitungan pembayaran harus dilakukan di backend.

9.  Perubahan status transaksi harus disimpan sebagai aktivitas yang dapat ditelusuri.

10. Transaksi tidak boleh dihapus secara permanen tanpa mekanisme pembatalan atau koreksi yang dapat diaudit.

**G. Integritas Database**

**\[REVISI\]**

Kolom paid_amount dan payment_status yang sebelumnya disimpan di tabel orders tidak lagi menjadi sumber perhitungan utama.

Keduanya dihitung dari data tabel payments dengan status Confirmed.

Pendekatan ini mencegah terjadinya ketidaksesuaian antara jumlah yang tercatat pada tabel pesanan dan riwayat pembayaran sebenarnya.

Backend harus menjalankan perubahan transaksi dan perhitungan terkait menggunakan database transaction agar data tidak tersimpan dalam keadaan sebagian berhasil.

**H. Acceptance Criteria**

- PIC dapat mencatat pembayaran DP.

- PIC dapat mencatat pembayaran pelunasan.

- PIC dapat mengonfirmasi atau menolak transaksi.

- Pembayaran Pending tidak masuk ke total pembayaran terkonfirmasi.

- Sisa tagihan dihitung secara akurat.

- Status pembayaran berubah sesuai akumulasi transaksi terkonfirmasi.

- Pembayaran dengan nominal tidak valid ditolak.

- Pembayaran yang melebihi sisa tagihan ditolak.

- Riwayat pembayaran dapat dilihat melalui halaman detail pesanan.

- Perubahan data tetap konsisten setelah halaman dimuat ulang.

**4.5 FR-04: Pembuatan Invoice Sederhana**

\[DIPERTAHANKAN – MEKANISME DIPERJELAS\]

**Deskripsi:**

Sistem menyediakan fitur pembuatan invoice sederhana berdasarkan data pesanan yang sudah tersimpan di database.

Invoice berfungsi sebagai dokumen informasi transaksi yang dapat ditampilkan kepada pelanggan melalui proses cetak atau penyimpanan PDF.

**A. Konten Invoice**

| **Komponen**     | **Keterangan**                              |
|------------------|---------------------------------------------|
| Business Header  | Nama Sevenluck Apparel dan informasi kontak |
| Invoice Number   | Nomor invoice unik                          |
| Order Code       | Nomor pesanan terkait                       |
| Invoice Date     | Tanggal penerbitan atau pencetakan          |
| Deadline         | Tenggat pengerjaan pesanan                  |
| Customer Name    | Nama pelanggan                              |
| Customer Contact | Kontak pelanggan                            |
| Product Details  | Rincian item produk                         |
| Quantity         | Jumlah produk                               |
| Unit Price       | Harga satuan                                |
| Subtotal         | Total per item                              |
| Total Amount     | Total seluruh pesanan                       |
| Total Paid       | Pembayaran terkonfirmasi                    |
| Outstanding      | Sisa tagihan                                |
| Payment Status   | Status pembayaran                           |

**B. Mekanisme Generate Invoice**

**\[REVISI\]**

Untuk menjaga kesederhanaan MVP, invoice menggunakan mekanisme *dynamic invoice generation*.

Artinya:

1.  PIC memilih pesanan yang sudah tersimpan.

2.  Frontend meminta informasi invoice ke backend.

3.  Backend mengambil data pesanan, item, dan pembayaran terkonfirmasi.

4.  Backend mengembalikan data dalam format JSON.

5.  Frontend menampilkan halaman Invoice Preview.

6.  Pengguna dapat mencetak atau memilih Save as PDF melalui browser.

Nomor invoice diturunkan secara konsisten dari nomor pesanan, misalnya:

Order Code : ORD-202611-0001

Invoice No. : INV-202611-0001

Nomor invoice harus bersifat unik dan tidak berubah ketika invoice yang sama dibuka atau dicetak kembali.

Pada MVP, invoice bukan modul akuntansi terpisah dan tidak mempunyai mekanisme pengiriman otomatis.

**Batasan dynamic invoice:** tampilan invoice mengambil data pesanan terbaru. Apabila informasi pesanan diubah setelah invoice dibuat, hasil cetakan berikutnya akan mengikuti data yang terbaru. Penyimpanan snapshot invoice yang tidak dapat berubah dapat dikembangkan jika dibutuhkan oleh UMKM.

**C. Acceptance Criteria**

- Invoice dapat dibuat berdasarkan pesanan yang valid.

- Nomor invoice bersifat unik dan konsisten.

- Informasi pelanggan sesuai dengan data pesanan.

- Rincian item dan total harga sesuai dengan database.

- Informasi pembayaran dihitung berdasarkan transaksi terkonfirmasi.

- Invoice dapat ditampilkan dalam halaman pratinjau.

- Invoice dapat dicetak atau disimpan sebagai PDF.

- Tampilan hasil cetak tidak menampilkan komponen navigasi aplikasi.

- Invoice tidak menghasilkan total yang berbeda dari pesanan.

**4.6 FR-05: Dasbor Visualisasi Penjualan & Integrasi Data Science**

\[DIPERTAHANKAN – DEFINISI METRIK DIREVISI\]

**Deskripsi:**

Sistem menyediakan dashboard yang menampilkan ringkasan kegiatan operasional dan performa penjualan berdasarkan data historis yang telah dibersihkan oleh tim Data Science serta transaksi baru yang tercatat pada aplikasi.

Tujuan fitur ini adalah memberikan informasi yang lebih mudah dipahami oleh PIC tanpa perlu memeriksa data penjualan secara manual satu per satu.

**A. Sumber Data**

1.  **Historical Sales Dataset**

Data penjualan Sevenluck Apparel periode Juli–September 2026 yang telah diperiksa, dibersihkan, dan divalidasi oleh tim Data Science.

2.  **Operational Transaction Data**

Data pesanan dan transaksi pembayaran yang dimasukkan ke aplikasi setelah MVP berjalan.

Kedua sumber data harus memiliki penanda dan identifikasi sumber yang jelas.

**B. Komponen Dashboard**

| **Komponen**           | **Definisi**                                          |
|------------------------|-------------------------------------------------------|
| Total Orders           | Jumlah pesanan operasional dalam periode yang dipilih |
| Total Order Value      | Total nilai pesanan operasional                       |
| Payment Received       | Akumulasi pembayaran terkonfirmasi                    |
| Outstanding Payment    | Total sisa tagihan pesanan                            |
| Active Orders          | Jumlah pesanan berstatus Baru dan Diproses            |
| Completed Orders       | Jumlah pesanan berstatus Selesai                      |
| Sales Trend            | Tren nilai penjualan berdasarkan periode              |
| Order Distribution     | Distribusi jumlah pesanan berdasarkan status          |
| Data Quality Indicator | Informasi data historis yang belum terverifikasi      |

**C. Definisi Perhitungan Metrik**

**\[REVISI PENTING\]**

Agar informasi keuangan tidak menyesatkan, setiap metrik memiliki definisi yang berbeda.

1.  **Total Order Value**

Jumlah nilai seluruh pesanan berdasarkan total harga setiap pesanan.

2.  **Payment Received**

Jumlah seluruh pembayaran dengan status Confirmed.

3.  **Outstanding Payment**

Total nilai tagihan yang belum dibayar berdasarkan transaksi terkonfirmasi.

4.  **Sales Trend**

Tren penjualan berdasarkan dataset historis tervalidasi dan data operasional yang memiliki definisi metrik sebanding.

5.  **Order Distribution**

Jumlah pesanan berdasarkan status pengerjaan pada database operasional.

6.  **Data Quality Indicator**

Jumlah dan informasi data historis yang dikecualikan karena belum tervalidasi.

Total nilai pesanan tidak boleh ditampilkan dengan label uang yang sudah diterima. Payment Received hanya menunjukkan pembayaran yang telah terkonfirmasi.

**D. Filter Dashboard**

Dashboard menyediakan filter berdasarkan:

- Hari ini.

- Minggu ini.

- Bulan ini.

- Rentang tanggal tertentu.

- Historical Data.

- Operational Data.

Jika pengguna memilih Combined Data, sistem hanya boleh menggabungkan dua sumber ketika definisi metrik dan periode tidak menyebabkan penghitungan ganda.

**E. Transparansi Kualitas Data**

**\[DIPERTAHANKAN – DIPERJELAS\]**

Apabila terdapat data historis yang memiliki nominal kosong, tidak wajar, atau belum dikonfirmasi:

- Data tersebut harus diidentifikasi.

- Data tidak boleh dikoreksi secara otomatis tanpa dasar.

- Data yang tidak valid tidak boleh dimasukkan ke dalam perhitungan omzet tervalidasi.

- Dashboard menampilkan jumlah data yang dikecualikan.

- Dashboard memberikan catatan kualitas data yang mudah dipahami pengguna.

Contoh:

Terdapat 3 data transaksi historis

yang belum terverifikasi.

Data tersebut dikecualikan dari

perhitungan omzet tervalidasi.

**\[TAMBAHAN\] Data historis dan transaksi operasional harus tetap dapat dibedakan pada visualisasi.**

Sistem tidak boleh menjumlahkan data historis dan operasional secara langsung apabila terdapat risiko transaksi yang sama tercatat pada kedua sumber.

**F. Integrasi dengan Data Science**

Alur integrasi:

Raw Historical Dataset

\|

v

Data Cleaning & EDA (DS)

\|

v

Validated CSV + Data Dictionary

\|

v

Import to PostgreSQL

\|

v

historical_sales

\|

v

Express Analytics Service

\|

v

GET /api/v1/analytics/summary

\|

v

React Dashboard

Tim Data Science bertanggung jawab menyerahkan:

- Dataset yang telah dibersihkan.

- Dokumentasi struktur kolom.

- Definisi metrik penjualan.

- Informasi data yang dikecualikan.

- Dokumentasi hasil analisis.

Tim Full-Stack bertanggung jawab melakukan import data, mengembangkan query analytics, serta menyajikan hasilnya melalui API.

**G. Acceptance Criteria**

- Dashboard menampilkan KPI berdasarkan data yang tersedia.

- Data operasional berasal dari database aplikasi.

- Data historis berasal dari dataset yang sudah dibersihkan.

- Grafik menampilkan periode yang sesuai dengan filter.

- Nilai pada grafik konsisten dengan sumber data.

- Status dan jumlah pesanan dihitung berdasarkan database operasional.

- Data tidak valid tidak dimasukkan ke perhitungan omzet tervalidasi.

- Dashboard menampilkan keterangan kualitas data.

- Jika dataset historis belum tersedia, dashboard tetap dapat menampilkan data operasional tanpa gagal.

**4.7 FR-06: Ekstraksi Teks Pesanan WhatsApp Berbasis Generative AI**

\[DIPERTAHANKAN – VALIDASI DAN PRIVASI DITAMBAHKAN\]

**Deskripsi:**

Sistem menyediakan fitur tambahan berbasis Generative AI yang membantu PIC mengubah percakapan pelanggan melalui WhatsApp menjadi data pesanan terstruktur.

Fitur ini ditujukan untuk mengurangi pengetikan ulang informasi pesanan, tetapi tidak menggantikan pemeriksaan dan keputusan pengguna.

**A. Alur Penggunaan**

1.  PIC membuka fitur ekstraksi AI.

2.  PIC menempelkan teks pesanan yang telah diterima melalui WhatsApp.

3.  PIC menekan tombol Ekstrak dengan AI.

4.  Frontend mengirimkan teks ke backend melalui Axios.

5.  Backend melakukan validasi input menggunakan Joi.

6.  Backend meneruskan permintaan ke layanan AI tim Next-Gen AI.

7.  Layanan AI mengembalikan data terstruktur.

8.  Backend memvalidasi struktur hasil AI.

9.  Hasil ekstraksi disimpan sebagai riwayat.

10. Frontend menerima hasil ekstraksi dalam bentuk draft.

11. PIC memeriksa dan memperbaiki informasi.

12. PIC menyimpan pesanan melalui mekanisme pencatatan normal.

**B. Data yang Diekstrak**

| **Field**        | **Tipe Data**  | **Keterangan**                              |
|------------------|----------------|---------------------------------------------|
| Customer Name    | String / Null  | Nama pelanggan                              |
| Customer Contact | String / Null  | Nomor kontak jika tersedia                  |
| Customer Segment | String / Null  | Perusahaan, sekolah, komunitas, dan lainnya |
| Product Type     | String / Null  | Jenis pakaian                               |
| Material Source  | String / Null  | Sumber bahan jika disebutkan                |
| Quantity         | Integer / Null | Jumlah produk                               |
| Size Breakdown   | Object / Null  | Rincian ukuran apabila tersedia             |
| Unit Price       | Number / Null  | Harga satuan jika disebutkan                |
| Deadline Date    | Date / Null    | Tenggat pesanan                             |
| Item Notes       | String / Null  | Keterangan tambahan                         |

**C. Contoh Input**

Halo kak Sevenluck, saya Budi dari PT Maju.

Mau pesan kaos sablon 24 pcs

bahan dari Sevenluck.

Deadline 30 November 2026 ya.

**D. Contoh Output JSON**

**\[REVISI – FORMAT OUTPUT DISTANDARKAN\]**

{

"customer_name": "Budi",

"customer_contact": null,

"customer_segment": "Perusahaan",

"items": \[

{

"product_type": "Kaos Sablon",

"material_source": "Bahan Sevenluck",

"quantity": 24,

"unit_price": null,

"size_breakdown": null,

"item_notes": null

}

\],

"deadline_date": "2026-11-30",

"missing_fields": \[

"customer_contact",

"unit_price"

\],

"needs_review": true

}

Data di atas hanya contoh output yang diharapkan. Format final harus disepakati dengan tim Next-Gen AI.

**E. Aturan Pemrosesan AI**

1.  AI tidak boleh mengarang informasi yang tidak tersedia pada teks.

2.  Informasi yang tidak ditemukan harus menggunakan nilai null.

3.  Output wajib mengikuti JSON schema yang telah disepakati.

4.  Backend melakukan validasi sebelum meneruskan hasil kepada frontend.

5.  Jika output tidak valid, sistem tidak boleh memasukkannya langsung ke formulir.

6.  Hasil ekstraksi hanya berupa draft.

7.  Pengguna wajib melakukan pemeriksaan sebelum menyimpan pesanan.

8.  AI tidak boleh menghitung atau menetapkan total tagihan sebagai sumber utama.

9.  Data yang berasal dari AI harus diperlakukan sebagai informasi yang belum diverifikasi.

10. Kesalahan layanan AI tidak boleh mengganggu fungsi pencatatan manual.

**F. Penyimpanan Riwayat AI**

**\[REVISI – PRIVASI DATA\]**

Sistem mencatat informasi hasil ekstraksi AI, meliputi:

- ID ekstraksi.

- Informasi hasil ekstraksi.

- Nama model atau versi model jika tersedia.

- Status pemrosesan.

- Waktu pemrosesan.

- Waktu respons atau latency.

- Keterangan error apabila terjadi kegagalan.

- Informasi apakah hasil ekstraksi diterapkan ke pesanan.

Teks mentah WhatsApp dapat mengandung informasi pribadi pelanggan. Oleh karena itu, penyimpanannya harus dibatasi.

Untuk MVP:

- Simpan output terstruktur dan metadata proses sebagai informasi utama riwayat AI.

- Penyimpanan teks mentah dilakukan hanya apabila memang diperlukan, memperoleh persetujuan penggunaan yang sesuai, dan memiliki mekanisme masking atau pembatasan retensi.

- Jangan menyimpan informasi percakapan yang tidak berkaitan dengan pemrosesan pesanan.

**G. Fallback Error Handling**

Apabila layanan AI:

- Mengalami timeout.

- Tidak dapat diakses.

- Mengalami keterbatasan kuota.

- Menghasilkan JSON tidak valid.

- Mengembalikan informasi yang tidak sesuai schema.

Backend harus mengembalikan respons error yang terstandar.

Contoh:

{

"status": "error",

"code": "AI_SERVICE_UNAVAILABLE",

"message": "Layanan ekstraksi AI sedang tidak tersedia. Silakan masukkan pesanan secara manual."

}

Frontend menampilkan pesan kepada pengguna dan tetap menyediakan formulir manual.

**H. Acceptance Criteria**

- PIC dapat memasukkan teks pesanan.

- Backend menerima teks melalui endpoint AI.

- Frontend tidak memanggil layanan AI secara langsung.

- Hasil AI mengikuti JSON schema.

- Field yang tidak ditemukan bernilai null.

- Output yang tidak valid ditangani oleh backend.

- Riwayat hasil ekstraksi disimpan sesuai kebijakan privasi.

- Hasil AI ditampilkan sebagai draft.

- PIC dapat mengubah hasil ekstraksi.

- Pesanan tidak tersimpan sebelum PIC melakukan konfirmasi.

- Aplikasi tetap dapat mencatat pesanan ketika AI tidak tersedia.

**4.8 FR-07: Panduan Penggunaan & Umpan Balik Sistem (UX Support)**

\[DIPERTAHANKAN\]

**Deskripsi:**

Sistem menyediakan panduan penggunaan dan umpan balik antarmuka untuk membantu PIC dalam menggunakan aplikasi secara mandiri.

**A. Panduan Penggunaan**

Sistem menyediakan halaman atau modal Panduan Penggunaan yang menjelaskan proses utama:

1.  Login ke aplikasi.

2.  Membuat pesanan baru.

3.  Melihat daftar pesanan.

4.  Memperbarui status pengerjaan.

5.  Mencatat DP dan pelunasan.

6.  Membuat invoice.

7.  Melihat dashboard penjualan.

8.  Menggunakan fitur ekstraksi AI apabila tersedia.

Panduan menggunakan istilah bisnis yang sederhana dan tidak berlebihan menggunakan terminologi teknis.

**B. Feedback System**

Setiap aktivitas yang melibatkan request API harus menampilkan status yang jelas.

| **Kondisi**            | **Feedback UI**       |
|------------------------|-----------------------|
| Data sedang dimuat     | Loading / Skeleton    |
| Data berhasil disimpan | Success Toast         |
| Data gagal disimpan    | Error Toast           |
| Form tidak valid       | Inline Validation     |
| Data tidak ditemukan   | Empty State           |
| Koneksi gagal          | Network Error Message |
| Pengguna belum login   | Redirect ke Login     |
| Layanan AI gagal       | AI Service Warning    |

**C. Acceptance Criteria**

- Panduan dapat dibuka dengan mudah.

- Instruksi dapat dipahami pengguna non-teknis.

- Setiap aktivitas memiliki feedback yang sesuai.

- Form menampilkan kesalahan pada field yang bermasalah.

- Pengguna dapat membedakan proses berhasil, gagal, dan sedang berjalan.

**5. Desain Database (PostgreSQL Schema)**

Bagian database merupakan salah satu bagian yang mengalami revisi paling penting dibandingkan PRD awal.

**\[REVISI – NORMALISASI DAN INTEGRITAS DATA\]**

Pada rancangan awal, tabel orders memiliki kolom paid_amount dan payment_status, sedangkan tabel payments juga menyimpan informasi transaksi. Pendekatan tersebut berpotensi menghasilkan ketidaksesuaian nilai apabila proses pembaruan tidak dilakukan secara konsisten.

Pada rancangan revisi, tabel payments menjadi sumber utama informasi pembayaran. Total pembayaran dan status pembayaran pesanan dihitung dari transaksi yang telah dikonfirmasi.

**5.1 Daftar Tabel Utama**

**\[REVISI\]**

| **No.** | **Tabel**            | **Fungsi**                                    |
|---------|----------------------|-----------------------------------------------|
| 1       | users                | Menyimpan akun pengguna internal              |
| 2       | orders               | Menyimpan informasi utama pesanan             |
| 3       | order_items          | Menyimpan rincian item dalam pesanan          |
| 4       | payments             | Menyimpan riwayat transaksi pembayaran        |
| 5       | order_status_history | Menyimpan riwayat perubahan status pesanan    |
| 6       | historical_sales     | Menyimpan data historis yang telah divalidasi |
| 7       | ai_extraction_logs   | Menyimpan riwayat hasil layanan Generative AI |

**Keputusan desain untuk MVP:**

- Informasi pelanggan disimpan langsung pada tabel orders agar implementasi tetap sederhana dan sesuai fokus pengelolaan pesanan.

- Modul Customer Relationship Management yang lebih lengkap tidak dibangun pada MVP.

- Invoice dihasilkan secara dinamis berdasarkan data pesanan, sehingga belum membutuhkan tabel invoices terpisah.

- Total pembayaran tidak disimpan sebagai sumber data independen pada tabel orders.

- Informasi status pembayaran dihitung berdasarkan transaksi yang telah dikonfirmasi.

**5.2 Entity Relationship Design (ERD)**

**\[REVISI\]**

\#chatgpt-mermaid-\_r_1bt\_{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;fill:rgb(237, 237, 237);}@keyframes edge-animation-frame{from{stroke-dashoffset:0;}}@keyframes dash{to{stroke-dashoffset:0;}}#chatgpt-mermaid-\_r_1bt\_ .edge-animation-slow{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 50s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-\_r_1bt\_ .edge-animation-fast{stroke-dasharray:9,5!important;stroke-dashoffset:900;animation:dash 20s linear infinite;stroke-linecap:round;}#chatgpt-mermaid-\_r_1bt\_ .error-icon{fill:rgb(48, 48, 48);}#chatgpt-mermaid-\_r_1bt\_ .error-text{fill:rgb(237, 237, 237);stroke:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_1bt\_ .edge-thickness-normal{stroke-width:1px;}#chatgpt-mermaid-\_r_1bt\_ .edge-thickness-thick{stroke-width:3.5px;}#chatgpt-mermaid-\_r_1bt\_ .edge-pattern-solid{stroke-dasharray:0;}#chatgpt-mermaid-\_r_1bt\_ .edge-thickness-invisible{stroke-width:0;fill:none;}#chatgpt-mermaid-\_r_1bt\_ .edge-pattern-dashed{stroke-dasharray:3;}#chatgpt-mermaid-\_r_1bt\_ .edge-pattern-dotted{stroke-dasharray:2;}#chatgpt-mermaid-\_r_1bt\_ .marker{fill:rgb(175, 175, 175);stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_1bt\_ .marker.cross{stroke:rgb(175, 175, 175);}#chatgpt-mermaid-\_r_1bt\_ svg{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";font-size:16px;}#chatgpt-mermaid-\_r_1bt\_ p{margin:0;}#chatgpt-mermaid-\_r_1bt\_ .entityBox{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);}#chatgpt-mermaid-\_r_1bt\_ .relationshipLabelBox{fill:rgb(48, 48, 48);opacity:0.7;background-color:rgb(48, 48, 48);}#chatgpt-mermaid-\_r_1bt\_ .relationshipLabelBox rect{opacity:0.5;}#chatgpt-mermaid-\_r_1bt\_ .labelBkg{background-color:rgba(48, 48, 48, 0.5);}#chatgpt-mermaid-\_r_1bt\_ .edgeLabel{background-color:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_1bt\_ .edgeLabel .label rect{fill:rgb(0, 0, 0);}#chatgpt-mermaid-\_r_1bt\_ .edgeLabel .label text{fill:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_1bt\_ .edgeLabel .label{fill:rgb(31, 78, 148);font-size:14px;}#chatgpt-mermaid-\_r_1bt\_ .label{font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";color:rgb(237, 237, 237);}#chatgpt-mermaid-\_r_1bt\_ .edge-pattern-dashed{stroke-dasharray:8,8;}#chatgpt-mermaid-\_r_1bt\_ .node rect,#chatgpt-mermaid-\_r_1bt\_ .node circle,#chatgpt-mermaid-\_r_1bt\_ .node ellipse,#chatgpt-mermaid-\_r_1bt\_ .node polygon{fill:rgb(9, 23, 44);stroke:rgb(31, 78, 148);stroke-width:1px;}#chatgpt-mermaid-\_r_1bt\_ .relationshipLine{stroke:rgb(175, 175, 175);stroke-width:1px;fill:none;}#chatgpt-mermaid-\_r_1bt\_ .marker{fill:none!important;stroke:rgb(175, 175, 175)!important;stroke-width:1;}#chatgpt-mermaid-\_r_1bt\_ \[data-look=neo\].labelBkg{background-color:rgba(48, 48, 48, 0.5);}#chatgpt-mermaid-\_r_1bt\_ .node .neo-node{stroke:rgb(31, 78, 148);}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node rect,#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].cluster rect,#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node polygon{stroke:url(#chatgpt-mermaid-\_r_1bt\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].swimlane.cluster rect{filter:none;}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node path{stroke:url(#chatgpt-mermaid-\_r_1bt\_-gradient);stroke-width:1px;}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node .outer-path{filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node .neo-line path{stroke:rgb(31, 78, 148);filter:none;}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node circle{stroke:url(#chatgpt-mermaid-\_r_1bt\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].node circle .state-start{fill:#000000;}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].icon-shape .icon{fill:url(#chatgpt-mermaid-\_r_1bt\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_1bt\_ \[data-look="neo"\].icon-shape .icon-neo path{stroke:url(#chatgpt-mermaid-\_r_1bt\_-gradient);filter:drop-shadow( 1px 2px 2px rgba(185,185,185,1));}#chatgpt-mermaid-\_r_1bt\_ :root{--mermaid-font-family:-apple-system-body,ui-sans-serif,-apple-system,system-ui,"Segoe UI",Helvetica,"Apple Color Emoji",Arial,sans-serif,"Segoe UI Emoji","Segoe UI Symbol";}USERSbigintidPKvarcharnamevarcharemailtextpassword_hashtimestamptzcreated_atORDERSbigintidPKvarcharorder_codeUKbigintuser_idFKvarcharcustomer_namevarcharcustomer_contactvarcharwork_statusdateorder_datedatedeadline_datenumerictotal_amountORDER_STATUS_HISTORYbigintidPKbigintorder_idFKbigintuser_idFKvarcharold_statusvarcharnew_statustimestamptzcreated_atORDER_ITEMSbigintidPKbigintorder_idFKvarcharproduct_typeintegerquantitynumericunit_pricenumericsubtotalPAYMENTSbigintidPKbigintorder_idFKnumericamountvarcharpayment_typevarcharpayment_statusdatepayment_dateAI_EXTRACTION_LOGSbigintidPKjsonbextracted_jsonvarcharmodel_usedvarcharstatusintegerlatency_mstimestamptzcreated_atHISTORICAL_SALESbigintidPKdatetransaction_datevarcharproduct_categoryintegerquantitynumerictotal_amountvarcharvalidation_flagcreatesupdatescontainsreceivestracksgenerates

historical_sales merupakan tabel yang diimpor dan dikelola berdasarkan output Data Science. Tabel tersebut tidak memiliki hubungan langsung dengan transaksi pesanan operasional karena berasal dari dataset sumber yang berbeda.

**5.3 Struktur Tabel Database (DDL Reference)**

**A. Tabel Users**

**\[TAMBAHAN\]**

Menyimpan informasi akun pengguna internal.

CREATE TABLE users (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

name VARCHAR(100) NOT NULL,

email VARCHAR(150) NOT NULL UNIQUE,

password_hash TEXT NOT NULL,

created_at TIMESTAMPTZ DEFAULT NOW(),

updated_at TIMESTAMPTZ DEFAULT NOW()

);

**B. Tabel Orders**

**\[REVISI\]**

Menyimpan informasi utama pesanan.

CREATE TABLE orders (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

order_code VARCHAR(30) UNIQUE NOT NULL,

user_id BIGINT NOT NULL REFERENCES users(id),

customer_name VARCHAR(120) NOT NULL,

customer_contact VARCHAR(50) NOT NULL,

customer_segment VARCHAR(50),

order_channel VARCHAR(50) NOT NULL,

order_date DATE NOT NULL DEFAULT CURRENT_DATE,

deadline_date DATE NOT NULL,

delivery_method VARCHAR(30) NOT NULL,

work_status VARCHAR(20) NOT NULL DEFAULT 'Baru'

CHECK (

work_status IN (

'Baru',

'Diproses',

'Selesai'

)

),

total_amount NUMERIC(14,2) NOT NULL DEFAULT 0

CHECK (total_amount \>= 0),

notes TEXT,

source_ai_log_id BIGINT,

created_at TIMESTAMPTZ DEFAULT NOW(),

updated_at TIMESTAMPTZ DEFAULT NOW(),

deleted_at TIMESTAMPTZ,

CHECK (deadline_date \>= order_date)

);

Perubahan penting:

- Menambahkan user_id untuk menelusuri pembuat pesanan.

- Menghapus paid_amount sebagai sumber nilai pembayaran yang disimpan secara terpisah.

- Menghapus payment_status yang sebelumnya disimpan di orders.

- Menambahkan source_ai_log_id untuk menghubungkan pesanan yang berasal dari draft AI.

- Menambahkan deleted_at sebagai dasar soft delete.

**C. Tabel Order Items**

**\[REVISI\]**

Menyimpan rincian produk dalam satu pesanan.

CREATE TABLE order_items (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

order_id BIGINT NOT NULL REFERENCES orders(id),

product_type VARCHAR(80) NOT NULL,

material_source VARCHAR(30) NOT NULL,

quantity INTEGER NOT NULL

CHECK (quantity \> 0),

unit_price NUMERIC(14,2) NOT NULL

CHECK (unit_price \>= 0),

subtotal NUMERIC(14,2) NOT NULL

CHECK (subtotal \>= 0),

color VARCHAR(50),

size_breakdown JSONB,

item_notes TEXT,

CHECK (subtotal = quantity \* unit_price)

);

size_breakdown digunakan apabila terdapat rincian jumlah pakaian berdasarkan ukuran, misalnya:

{

"S": 5,

"M": 10,

"L": 10,

"XL": 5

}

Rincian ukuran bersifat opsional dan harus sesuai total quantity item.

**D. Tabel Payments**

**\[REVISI PENTING\]**

Menyimpan seluruh transaksi pembayaran yang berkaitan dengan pesanan.

CREATE TABLE payments (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

order_id BIGINT NOT NULL REFERENCES orders(id),

payment_type VARCHAR(20) NOT NULL

CHECK (

payment_type IN (

'DP',

'Pelunasan',

'Lainnya'

)

),

amount NUMERIC(14,2) NOT NULL

CHECK (amount \> 0),

payment_date DATE NOT NULL DEFAULT CURRENT_DATE,

payment_method VARCHAR(50) NOT NULL,

payment_status VARCHAR(20) NOT NULL DEFAULT 'Pending'

CHECK (

payment_status IN (

'Pending',

'Confirmed',

'Rejected'

)

),

notes TEXT,

created_at TIMESTAMPTZ DEFAULT NOW(),

updated_at TIMESTAMPTZ DEFAULT NOW()

);

**Perubahan penting:**

- Mengganti is_confirmed BOOLEAN menjadi payment_status.

- Status pembayaran menjadi lebih eksplisit.

- Default transaksi menjadi Pending, bukan otomatis TRUE.

- Pembayaran hanya dihitung setelah dikonfirmasi.

**E. Tabel Order Status History**

**\[TAMBAHAN\]**

Menyimpan catatan setiap perubahan status pengerjaan.

CREATE TABLE order_status_history (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

order_id BIGINT NOT NULL REFERENCES orders(id),

user_id BIGINT NOT NULL REFERENCES users(id),

old_status VARCHAR(20),

new_status VARCHAR(20) NOT NULL

CHECK (

new_status IN (

'Baru',

'Diproses',

'Selesai'

)

),

notes TEXT,

created_at TIMESTAMPTZ DEFAULT NOW()

);

**F. Tabel Historical Sales**

**\[DIPERTAHANKAN – DIPERJELAS\]**

Menyimpan dataset historis penjualan yang telah diproses dan divalidasi tim Data Science.

CREATE TABLE historical_sales (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

source_reference VARCHAR(100) NOT NULL,

transaction_date DATE,

product_category VARCHAR(80),

quantity INTEGER,

total_amount NUMERIC(14,2),

validation_flag VARCHAR(30) NOT NULL

DEFAULT 'verified'

CHECK (

validation_flag IN (

'verified',

'unverified_anomaly'

)

),

anomaly_note TEXT,

imported_at TIMESTAMPTZ DEFAULT NOW()

);

Data yang tidak lengkap atau tidak wajar dapat disimpan sebagai catatan anomali, tetapi tidak boleh ikut dihitung dalam metrik keuangan tervalidasi.

Struktur kolom final harus mengikuti data dictionary yang disepakati bersama tim Data Science.

**G. Tabel AI Extraction Logs**

**\[REVISI – PRIVASI DAN RELASI DATA\]**

Menyimpan riwayat proses ekstraksi teks pesanan yang dilakukan oleh layanan Generative AI.

CREATE TABLE ai_extraction_logs (

id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

extracted_json JSONB,

model_used VARCHAR(80),

status VARCHAR(20) NOT NULL

CHECK (

status IN (

'success',

'partial',

'failed'

)

),

error_message TEXT,

latency_ms INTEGER,

is_applied_to_order BOOLEAN DEFAULT FALSE,

created_at TIMESTAMPTZ DEFAULT NOW()

);

Teks mentah WhatsApp tidak menjadi kolom permanen secara default. Penyimpanan raw text hanya dilakukan apabila mendapatkan persetujuan yang diperlukan dan mempunyai alasan operasional yang jelas.

**H. Relasi AI Log dengan Orders**

**\[TAMBAHAN\]**

Setelah kedua tabel tersedia, tambahkan foreign key:

ALTER TABLE orders

ADD CONSTRAINT fk_orders_ai_log

FOREIGN KEY (source_ai_log_id)

REFERENCES ai_extraction_logs(id)

ON DELETE SET NULL;

**I. Indexing**

**\[TAMBAHAN\]**

Untuk membantu pencarian dan pengambilan data:

CREATE INDEX idx_orders_order_date

ON orders(order_date);

CREATE INDEX idx_orders_deadline

ON orders(deadline_date);

CREATE INDEX idx_orders_work_status

ON orders(work_status);

CREATE INDEX idx_orders_customer_name

ON orders(customer_name);

CREATE INDEX idx_payments_order_id

ON payments(order_id);

CREATE INDEX idx_payments_status

ON payments(payment_status);

CREATE INDEX idx_historical_sales_date

ON historical_sales(transaction_date);

CREATE INDEX idx_ai_logs_created_at

ON ai_extraction_logs(created_at);

Index diterapkan pada kolom yang sering digunakan dalam filter, pencarian, atau relasi.

**J. Aturan Penghapusan Data**

**\[REVISI PENTING\]**

1.  Data pesanan tidak dihapus secara permanen melalui operasi normal aplikasi.

2.  Pesanan yang perlu dihapus menggunakan mekanisme soft delete.

3.  Pembayaran yang sudah dikonfirmasi tidak boleh ikut terhapus ketika pesanan dinonaktifkan.

4.  Riwayat status tetap dipertahankan.

5.  Pembatalan transaksi harus tercatat melalui status atau mekanisme koreksi yang dapat ditelusuri.

6.  Penghapusan akun yang masih memiliki relasi data harus ditangani secara hati-hati.

Dengan pendekatan ini, riwayat transaksi dan aktivitas operasional tetap dapat ditelusuri.

**K. Aturan Transaksi Database**

**\[TAMBAHAN\]**

Operasi yang melibatkan beberapa tabel harus menggunakan database transaction.

Contohnya ketika menyimpan pesanan:

1.  Membuat data utama pesanan.

2.  Menyimpan seluruh item pesanan.

3.  Menghitung dan memvalidasi total harga.

4.  Menyimpan riwayat status awal.

5.  Menyelesaikan transaksi database apabila seluruh proses berhasil.

Apabila salah satu proses gagal, seluruh operasi harus dibatalkan menggunakan mekanisme rollback.

Aturan serupa berlaku untuk pencatatan dan konfirmasi pembayaran.

**6. Kontrak API (REST API Specification)**

Bagian ini menjadi acuan komunikasi antara frontend, backend, Data Science, dan Next-Gen AI.

**\[DIPERTAHANKAN – DIPERLUAS\]**

Seluruh endpoint menggunakan standar REST API dengan base URL:

/api/v1

Frontend berkomunikasi dengan backend menggunakan Axios. Backend menjadi pusat validasi dan pengelolaan business logic.

**6.1 Standar Format Response JSON**

**A. Success Response**

{

"status": "success",

"message": "Pesanan berhasil disimpan.",

"data": {

"id": 1,

"order_code": "ORD-202611-0001",

"customer_name": "Budi",

"work_status": "Baru",

"total_amount": 3000000

},

"meta": null

}

**B. Error Response**

{

"status": "error",

"code": "VALIDATION_ERROR",

"message": "Data pesanan tidak valid.",

"errors": \[

{

"field": "deadline_date",

"message": "Tenggat waktu tidak boleh lebih awal dari tanggal pesanan."

}

\]

}

**C. Pagination Response**

{

"status": "success",

"message": "Data pesanan berhasil diambil.",

"data": \[\],

"meta": {

"page": 1,

"limit": 20,

"total": 45,

"total_pages": 3

}

}

**6.2 HTTP Status Code**

**\[REVISI – STANDARISASI STATUS CODE\]**

| **HTTP Status**           | **Penggunaan**                                             |
|---------------------------|------------------------------------------------------------|
| 200 OK                    | Request berhasil                                           |
| 201 Created               | Data berhasil dibuat                                       |
| 204 No Content            | Request berhasil tanpa response body                       |
| 400 Bad Request           | Format atau validasi request tidak sesuai                  |
| 401 Unauthorized          | Pengguna belum terautentikasi                              |
| 403 Forbidden             | Pengguna tidak memiliki hak akses                          |
| 404 Not Found             | Data atau resource tidak ditemukan                         |
| 409 Conflict              | Terjadi konflik data                                       |
| 422 Unprocessable Entity  | Request valid secara format tetapi melanggar aturan bisnis |
| 500 Internal Server Error | Terjadi kesalahan internal server                          |
| 503 Service Unavailable   | Layanan eksternal tidak tersedia                           |

Semua error response harus mengikuti format yang konsisten agar frontend dapat menangani kesalahan secara terstruktur.

**6.3 Daftar Endpoint Utama**

**\[REVISI – ENDPOINT AUTHENTICATION DAN PEMBAYARAN DIPERJELAS\]**

**A. Authentication API**

| **Method** | **Endpoint**        | **Fungsi**                           |
|------------|---------------------|--------------------------------------|
| POST       | /api/v1/auth/login  | Login pengguna                       |
| POST       | /api/v1/auth/logout | Logout pengguna                      |
| GET        | /api/v1/auth/me     | Mendapatkan informasi pengguna aktif |

**B. Health Check API**

| **Method** | **Endpoint**            | **Fungsi**                 |
|------------|-------------------------|----------------------------|
| GET        | /api/v1/health          | Memeriksa kondisi server   |
| GET        | /api/v1/health/database | Memeriksa koneksi database |

Endpoint health check tidak boleh menampilkan credential, connection string, atau informasi sensitif lainnya.

**C. Orders API**

| **Method** | **Endpoint**               | **Fungsi**                                |
|------------|----------------------------|-------------------------------------------|
| GET        | /api/v1/orders             | Mengambil daftar pesanan                  |
| GET        | /api/v1/orders/:id         | Mengambil detail pesanan                  |
| POST       | /api/v1/orders             | Membuat pesanan baru                      |
| PUT        | /api/v1/orders/:id         | Mengubah informasi pesanan                |
| PATCH      | /api/v1/orders/:id/status  | Mengubah status pengerjaan                |
| GET        | /api/v1/orders/:id/history | Mengambil riwayat perubahan status        |
| DELETE     | /api/v1/orders/:id         | Menonaktifkan pesanan melalui soft delete |

**Contoh query pencarian:**

GET /api/v1/orders?search=Budi

GET /api/v1/orders?work_status=Baru

GET /api/v1/orders?work_status=Diproses&sort=deadline_asc

GET /api/v1/orders?page=1&limit=20

**D. Payments API**

| **Method** | **Endpoint**                       | **Fungsi**                           |
|------------|------------------------------------|--------------------------------------|
| GET        | /api/v1/payments                   | Mengambil daftar pembayaran          |
| GET        | /api/v1/payments/:id               | Mengambil detail pembayaran          |
| POST       | /api/v1/orders/:id/payments        | Mencatat transaksi pembayaran        |
| PATCH      | /api/v1/payments/:id/status        | Mengonfirmasi atau menolak transaksi |
| GET        | /api/v1/orders/:id/payments        | Melihat riwayat pembayaran pesanan   |
| GET        | /api/v1/orders/:id/payment-summary | Melihat ringkasan pembayaran         |

**E. Invoice API**

| **Method** | **Endpoint**               | **Fungsi**                                 |
|------------|----------------------------|--------------------------------------------|
| GET        | /api/v1/orders/:id/invoice | Mengambil data invoice berdasarkan pesanan |

**\[REVISI\]**

Pada MVP, endpoint invoice cukup mengembalikan informasi yang diperlukan untuk Invoice Preview. Proses pencetakan atau Save as PDF dilakukan melalui browser menggunakan CSS @media print.

**F. Analytics API**

| **Method** | **Endpoint**                   | **Fungsi**                                 |
|------------|--------------------------------|--------------------------------------------|
| GET        | /api/v1/analytics/summary      | Mengambil ringkasan KPI                    |
| GET        | /api/v1/analytics/sales-trend  | Mengambil tren penjualan                   |
| GET        | /api/v1/analytics/order-status | Mengambil distribusi status pesanan        |
| GET        | /api/v1/analytics/data-quality | Mengambil informasi kualitas data historis |

Contoh query:

GET /api/v1/analytics/summary?start_date=2026-07-01&end_date=2026-12-31&source=combined

Parameter source dapat menggunakan:

- historical

- operational

- combined

**G. Generative AI API**

| **Method** | **Endpoint**             | **Fungsi**                         |
|------------|--------------------------|------------------------------------|
| POST       | /api/v1/ai/extract-order | Memproses ekstraksi teks pesanan   |
| GET        | /api/v1/ai/logs          | Mengambil riwayat ekstraksi AI     |
| GET        | /api/v1/ai/logs/:id      | Mengambil detail riwayat ekstraksi |

Endpoint AI hanya diimplementasikan setelah integrasi dengan tim Next-Gen AI disepakati dan fitur core selesai.

**6.4 Contoh API Contract dengan Tim Next-Gen AI**

**\[REVISI – FORMAT REQUEST/RESPONSE DISTANDARKAN\]**

Endpoint komunikasi frontend ke backend:

POST /api/v1/ai/extract-order

Contoh request:

{

"raw_text": "Halo kak Sevenluck, saya Budi dari PT Maju. Mau pesan kaos sablon 24 pcs bahan dari sana, deadline 30 November 2026 ya."

}

Backend melakukan validasi terhadap raw_text, lalu meneruskannya ke layanan AI.

Contoh output terstruktur dari layanan AI:

{

"customer_name": "Budi",

"customer_contact": null,

"customer_segment": "Perusahaan",

"items": \[

{

"product_type": "Kaos Sablon",

"material_source": "Bahan Sevenluck",

"quantity": 24,

"unit_price": null,

"size_breakdown": null,

"item_notes": null

}

\],

"deadline_date": "2026-11-30",

"missing_fields": \[

"customer_contact",

"unit_price"

\],

"needs_review": true

}

Contoh response dari backend ke frontend:

{

"status": "success",

"message": "Teks berhasil diekstrak. Silakan periksa kembali hasilnya.",

"data": {

"ai_log_id": 12,

"extracted_draft": {

"customer_name": "Budi",

"customer_contact": null,

"customer_segment": "Perusahaan",

"items": \[

{

"product_type": "Kaos Sablon",

"material_source": "Bahan Sevenluck",

"quantity": 24,

"unit_price": null,

"size_breakdown": null,

"item_notes": null

}

\],

"deadline_date": "2026-11-30",

"missing_fields": \[

"customer_contact",

"unit_price"

\],

"needs_review": true

}

}

}

**Ketentuan integrasi:**

1.  Nama field harus disepakati antara FS dan AE sebelum implementasi.

2.  Field yang tidak ditemukan tidak boleh diisi menggunakan asumsi AI.

3.  Tanggal menggunakan format ISO YYYY-MM-DD.

4.  Quantity harus berupa integer.

5.  Unit price harus berupa angka atau null.

6.  Hasil harus lolos schema validation sebelum diteruskan ke frontend.

7.  Backend menyimpan riwayat ekstraksi.

8.  Frontend memperlakukan data AI sebagai draft yang belum diverifikasi.

**6.5 Contoh API Contract dengan Tim Data Science**

**\[REVISI – MODEL INTEGRASI DISESUAIKAN\]**

Untuk MVP, tim Data Science menyerahkan dataset historis yang sudah dibersihkan beserta data dictionary.

Backend kemudian mengimpor dataset tersebut ke tabel historical_sales dan menyediakan API analytics.

Dengan demikian, frontend tidak mengambil file CSV secara langsung dari tim Data Science.

Endpoint yang digunakan:

GET /api/v1/analytics/summary

Contoh response:

{

"status": "success",

"message": "Data analytics berhasil diambil.",

"data": {

"source": {

"historical": true,

"operational": true

},

"kpi": {

"total_orders": 45,

"total_order_value": 25000000,

"payment_received": 18000000,

"outstanding_payment": 7000000,

"unverified_records_count": 3

},

"historical_sales_trend": \[

{

"period": "2026-07",

"order_count": 38,

"verified_revenue": 14200000

},

{

"period": "2026-08",

"order_count": 45,

"verified_revenue": 16800000

}

\],

"operational_sales_trend": \[\],

"status_breakdown": \[

{

"status": "Baru",

"count": 5

},

{

"status": "Diproses",

"count": 8

},

{

"status": "Selesai",

"count": 12

}

\],

"data_quality": {

"unverified_records_count": 3,

"note": "Terdapat 3 data historis yang belum tervalidasi dan dikecualikan dari perhitungan omzet."

}

}

}

**PENTING:** angka pada contoh response di atas hanya data ilustrasi untuk menunjukkan format API. Angka tersebut bukan hasil analisis aktual atau data resmi Sevenluck Apparel.

**Data Contract dengan Data Science**

Tim FS membutuhkan kesepakatan berikut sebelum mengimpor dataset:

| **Field**        | **Tipe Data** | **Keterangan**    |
|------------------|---------------|-------------------|
| transaction_date | DATE          | Tanggal transaksi |
| product_category | VARCHAR       | Kategori produk   |
| quantity         | INTEGER       | Jumlah produk     |
| total_amount     | DECIMAL       | Nominal transaksi |
| validation_flag  | VARCHAR       | Status validasi   |
| anomaly_note     | TEXT          | Catatan anomali   |

Tim Data Science harus menjelaskan:

- Definisi satu baris data.

- Apakah satu baris mewakili satu pesanan atau satu transaksi.

- Definisi omzet yang digunakan.

- Cara menangani nominal kosong.

- Cara mengidentifikasi duplikasi.

- Periode data.

- Jumlah data yang tidak dapat digunakan.

Definisi satu baris data ini sangat penting agar jumlah pesanan dan jumlah transaksi tidak tertukar.

**6.6 Standar Validasi Joi**

**\[DIPERTAHANKAN – DIPERLUAS\]**

Backend harus memvalidasi seluruh request yang membutuhkan input sebelum diteruskan ke business logic atau database.

Contoh validasi Joi:

**A. Validasi Pesanan**

const Joi = require('joi');

const createOrderSchema = Joi.object({

customer_name: Joi.string()

.trim()

.min(2)

.max(120)

.required(),

customer_contact: Joi.string()

.pattern(/^\[0-9+\\\s\]{8,20}\$/)

.required(),

customer_segment: Joi.string()

.allow(null, ''),

order_channel: Joi.string()

.valid(

'WhatsApp Business',

'Media Sosial',

'Marketplace',

'Offline Store'

)

.required(),

order_date: Joi.date()

.iso()

.required(),

deadline_date: Joi.date()

.iso()

.min(Joi.ref('order_date'))

.required(),

delivery_method: Joi.string()

.valid('Offline', 'Ekspedisi')

.required(),

items: Joi.array()

.min(1)

.items(

Joi.object({

product_type: Joi.string()

.required(),

material_source: Joi.string()

.valid(

'Bahan Sevenluck',

'Bawa Bahan Sendiri'

)

.required(),

quantity: Joi.number()

.integer()

.min(1)

.required(),

unit_price: Joi.number()

.min(0)

.required(),

color: Joi.string()

.allow(null, ''),

item_notes: Joi.string()

.allow(null, '')

})

)

.required()

});

**B. Validasi Pembayaran**

const paymentSchema = Joi.object({

payment_type: Joi.string()

.valid('DP', 'Pelunasan', 'Lainnya')

.required(),

amount: Joi.number()

.positive()

.required(),

payment_date: Joi.date()

.iso()

.required(),

payment_method: Joi.string()

.required(),

notes: Joi.string()

.allow(null, '')

});

**C. Validasi AI Extraction**

const aiExtractionSchema = Joi.object({

raw_text: Joi.string()

.trim()

.min(10)

.max(10000)

.required()

});

Validasi di atas merupakan contoh kontrak awal. Implementasi final harus menyesuaikan kebutuhan masing-masing endpoint.

**6.7 Standard API Error Handling**

**\[TAMBAHAN\]**

Backend menggunakan centralized error handler untuk memastikan seluruh error mempunyai format response yang konsisten.

| **Skenario**            | **Respons**               |
|-------------------------|---------------------------|
| Input tidak valid       | 400                       |
| Pengguna belum login    | 401                       |
| Tidak memiliki akses    | 403                       |
| Data tidak ditemukan    | 404                       |
| Status bertentangan     | 409 atau 422 sesuai kasus |
| Business rule dilanggar | 422                       |
| Database gagal          | 500                       |
| Layanan Gen AI gagal    | 503                       |

Backend tidak boleh menampilkan informasi teknis internal yang bersifat sensitif kepada pengguna.

**7. Persyaratan Non-Fungsional (NFR) & Desain UI/UX**

**7.1 Performance**

**\[DIPERTAHANKAN – DIPERJELAS\]**

- Halaman utama ditargetkan dapat ditampilkan dalam waktu maksimal 3 detik pada kondisi jaringan normal.

- API menggunakan pagination untuk daftar data yang besar.

- Query database harus menggunakan parameterized query.

- Index diterapkan pada kolom yang sering digunakan untuk pencarian dan filter.

- Proses pemanggilan layanan AI memiliki batas waktu dan penanganan timeout.

- Data dashboard dapat diambil berdasarkan periode agar tidak memuat seluruh transaksi secara berlebihan.

Target performa ini menjadi sasaran pengujian, bukan jaminan waktu respons dalam seluruh kondisi jaringan dan hosting.

**7.2 Security & Privacy**

**\[REVISI – DIPERLUAS\]**

1.  DATABASE_URL, JWT_SECRET, dan AI_API_KEY hanya disimpan di environment variable backend.

2.  File .env tidak boleh diunggah ke GitHub.

3.  Password menggunakan bcrypt hashing.

4.  Seluruh endpoint internal membutuhkan autentikasi.

5.  Konfigurasi CORS hanya mengizinkan origin frontend yang telah ditentukan.

6.  Query database menggunakan parameterized query.

7.  Backend memvalidasi input untuk mengurangi risiko injection dan data tidak valid.

8.  Informasi pelanggan hanya disimpan sesuai kebutuhan operasional.

9.  Data historis yang digunakan dalam demonstrasi publik harus disamarkan sesuai kesepakatan UMKM.

10. Teks WhatsApp yang mengandung data pribadi tidak disimpan secara permanen tanpa kebutuhan dan persetujuan yang sesuai.

11. Error log tidak boleh mencatat password, token, atau API key.

12. Koneksi aplikasi dengan database dan layanan eksternal menggunakan protokol terenkripsi.

**7.3 Reliability & Error Handling**

**\[DIPERTAHANKAN – DIPERLUAS\]**

- Kegagalan AI tidak boleh menghentikan pencatatan pesanan manual.

- Kegagalan pengambilan data analytics tidak boleh menghambat Order Management.

- Kesalahan database harus ditangani menggunakan centralized error handler.

- Operasi yang mengubah beberapa tabel harus menggunakan database transaction.

- Sistem harus memberikan pesan yang mudah dipahami apabila terjadi kegagalan.

- Data yang sudah tersimpan tidak boleh berubah hanya karena frontend mengalami kegagalan saat menampilkan halaman.

**7.4 UI/UX Requirements**

**\[DIPERTAHANKAN – DIPERJELAS\]**

**A. Design-First**

Tim harus membuat mockup atau wireframe sebelum memulai implementasi frontend.

Mockup meliputi:

- Halaman Login.

- Dashboard Overview.

- Halaman Daftar Pesanan.

- Formulir Pencatatan Pesanan.

- Detail Pesanan.

- Halaman Pembayaran.

- Invoice Preview.

- Dashboard Analytics.

- Panel AI Order Extraction jika fitur tambahan dikerjakan.

Desain harus menunjukkan hubungan antara komponen dan kebutuhan operasional, bukan sekadar menggunakan template dashboard umum.

**B. Design Direction**

Pendekatan visual yang digunakan:

**Modern Minimalist Business ERP**

Karakteristik:

- Tata letak sederhana dan terstruktur.

- Hirarki informasi jelas.

- Komponen UI konsisten.

- Warna status mudah dibedakan.

- Ruang kosong yang proporsional.

- Formulir yang mudah dipahami.

- Dashboard berorientasi pada informasi bisnis.

**C. Status Indicator**

| **Elemen**         | **Warna yang Direkomendasikan** |
|--------------------|---------------------------------|
| Baru               | Biru                            |
| Diproses           | Amber / Kuning                  |
| Selesai            | Hijau                           |
| Pending Payment    | Amber                           |
| Confirmed Payment  | Hijau                           |
| Rejected Payment   | Merah                           |
| Mendekati Deadline | Merah / Warning                 |

Warna tidak boleh menjadi satu-satunya penanda status. Setiap badge harus tetap menampilkan teks status.

**D. Navigation Structure**

**\[REVISI – KONSISTENSI DENGAN JUMLAH MODUL\]**

Gunakan navigasi yang sederhana dengan kelompok menu:

SEVENLUCK ERP

OVERVIEW

\- Dashboard

OPERATIONS

\- Orders

\- Payments

\- Invoices

ANALYTICS

\- Sales Analytics

OTHER

\- User Guide

\- Logout

Tidak perlu membuat menu Customer Management terpisah pada MVP karena informasi pelanggan disimpan dan ditelusuri melalui data pesanan.

**E. Responsive Design**

Antarmuka harus nyaman digunakan melalui desktop dan perangkat mobile.

Target pengujian:

| **Perangkat** | **Resolusi Referensi** |
|---------------|------------------------|
| Smartphone    | 360–430 px             |
| Tablet        | 768 px                 |
| Desktop       | 1280 px atau lebih     |

Ketentuan:

- Form harus nyaman digunakan pada layar kecil.

- Tabel memiliki tampilan alternatif berupa card list pada mobile.

- Tombol aksi memiliki ukuran yang mudah disentuh.

- Modal tidak terpotong oleh layar.

- Dashboard chart menyesuaikan ukuran layar.

- Tidak terdapat horizontal overflow yang mengganggu penggunaan.

**7.5 UX Principles**

**\[DIPERTAHANKAN – DITAMBAHKAN IMPLEMENTASINYA\]**

| **Prinsip**                         | **Penerapan di Sevenluck ERP**                                   |
|-------------------------------------|------------------------------------------------------------------|
| Visibility of System Status         | Loading, success, error, dan status pengerjaan terlihat jelas.   |
| Match Between System and Real World | Menggunakan istilah bisnis yang mudah dipahami PIC.              |
| User Control and Freedom            | Pengguna dapat membatalkan tindakan sebelum menyimpan.           |
| Consistency and Standards           | Komponen, warna, dan navigasi konsisten.                         |
| Error Prevention                    | Validasi form sebelum data dikirim.                              |
| Recognition Rather Than Recall      | Informasi penting dapat dilihat tanpa mengingat data sebelumnya. |
| Aesthetic and Minimalist Design     | Mengurangi elemen yang tidak dibutuhkan.                         |
| Gestalt Proximity                   | Informasi yang saling berhubungan dikelompokkan.                 |
| Gestalt Similarity                  | Elemen dengan fungsi serupa memiliki tampilan konsisten.         |
| Feedback                            | Setiap tindakan mempunyai respons yang jelas.                    |

**7.6 UI Components**

**\[TAMBAHAN\]**

| **Komponen** | **Implementasi**                    |
|--------------|-------------------------------------|
| Text Input   | Nama pelanggan, nomor kontak        |
| Number Input | Quantity, harga, nominal pembayaran |
| Select       | Kanal pesanan, produk, status       |
| Date Picker  | Tanggal pesanan dan deadline        |
| Textarea     | Catatan pesanan                     |
| Radio Button | Pilihan metode tertentu             |
| Checkbox     | Pilihan tambahan                    |
| Dynamic Form | Penambahan item pesanan             |
| Modal        | Konfirmasi aksi                     |
| Table        | Daftar pesanan dan transaksi        |
| Card         | KPI dan ringkasan                   |
| Badge        | Status pesanan dan pembayaran       |
| Toast        | Notifikasi sistem                   |
| Skeleton     | Loading data                        |
| Empty State  | Kondisi belum terdapat data         |
| Pagination   | Navigasi data                       |
| Chart        | Visualisasi penjualan               |

**8. Matriks Kepatuhan Checklist Teknis Full-Stack AI (Main Quest Audit)**

Bagian ini digunakan untuk memastikan seluruh persyaratan wajib Learning Path AI Full-Stack Developer telah direncanakan dan memiliki bukti implementasi.

**\[DIPERTAHANKAN – PEMETAAN BUKTI DIPERJELAS\]**

**8.1 Checklist Fungsional Umum**

| **No.** | **Kriteria Wajib**                           | **Implementasi Sevenluck ERP**                           | **Bukti**               |
|---------|----------------------------------------------|----------------------------------------------------------|-------------------------|
| 1       | Menyelesaikan satu masalah UMKM yang jelas   | Sistem pencatatan dan pelacakan pesanan terpusat         | Form dan daftar pesanan |
| 2       | Minimal dua fitur utama                      | Order Management, Payment Management, Invoice, Dashboard | Fitur aplikasi          |
| 3       | Hasil sesuai input dan tindakan pengguna     | Validasi, kalkulasi, dan penyimpanan pesanan             | Pengujian fungsional    |
| 4       | Feedback aksi berhasil, gagal, atau diproses | Loading, Toast, dan Error Message                        | Demonstrasi UI          |
| 5       | Mudah digunakan UMKM                         | Navigasi sederhana dan panduan penggunaan                | Panduan dan UAT         |
| 6       | Dapat diakses secara online                  | Deployment frontend dan backend                          | URL aplikasi            |

**8.2 Checklist Arsitektur & Teknologi**

| **No.** | **Kriteria Wajib**            | **Implementasi**        | **Bukti**                   |
|---------|-------------------------------|-------------------------|-----------------------------|
| 1       | Frontend dan backend terpisah | React dan Express       | Struktur repository         |
| 2       | Networking call               | HTTP REST API           | Source code Axios           |
| 3       | Module bundler                | Vite                    | vite.config.js              |
| 4       | Backend Express               | Node.js + Express       | package.json dan server     |
| 5       | URL API sesuai konvensi       | /api/v1/resource        | Dokumentasi API             |
| 6       | CSS Framework                 | Tailwind CSS            | Konfigurasi dan source code |
| 7       | Modern UI Component           | shadcn/ui               | Komponen antarmuka          |
| 8       | Networking menggunakan Axios  | Axios instance terpusat | src/services/api.js         |

**8.3 Checklist Integrasi & Data**

| **No.** | **Kriteria Wajib**                           | **Implementasi**          | **Bukti**                  |
|---------|----------------------------------------------|---------------------------|----------------------------|
| 1       | Data tersimpan secara persisten              | PostgreSQL Neon           | Database dan pengujian     |
| 2       | Layanan Gen AI diakses melalui backend       | Express AI Proxy          | Endpoint /ai/extract-order |
| 3       | Hasil Data Science tampil pada fitur relevan | Dashboard Sales Analytics | Visualisasi penjualan      |
| 4       | Riwayat hasil Gen AI tersimpan               | Tabel ai_extraction_logs  | Database                   |
| 5       | Format data disepakati dengan tim lain       | API dan Data Contract     | Dokumen integrasi          |

**8.4 Checklist Keandalan**

| **No.** | **Kriteria Wajib**                | **Implementasi**            | **Bukti**           |
|---------|-----------------------------------|-----------------------------|---------------------|
| 1       | Backend memakai schema validation | Joi                         | Validator           |
| 2       | Menangani kegagalan aplikasi      | Global Error Handler        | Testing             |
| 3       | Menangani kegagalan Gen AI        | AI Fallback                 | AI Failure Testing  |
| 4       | Menangani kegagalan Data Science  | Analytics Fallback          | Integration Testing |
| 5       | Pesan error jelas                 | Standard API Error Response | API Testing         |

**8.5 Checklist UX dan Kolaborasi**

| **No.** | **Kriteria Wajib**                 | **Implementasi**                                     | **Bukti**             |
|---------|------------------------------------|------------------------------------------------------|-----------------------|
| 1       | Mockup dibuat sebelum pengembangan | Figma Wireframe dan High-Fidelity Design             | Figma File            |
| 2       | Responsif                          | Desktop dan Mobile Layout                            | Responsive Testing    |
| 3       | Keputusan desain jelas             | Sevenluck ERP Design System                          | Design Documentation  |
| 4       | Git digunakan                      | Git Workflow                                         | Commit History        |
| 5       | Repository GitHub                  | Frontend dan Backend Repository                      | GitHub                |
| 6       | Kontrak API disepakati             | API Contract                                         | OpenAPI / Dokumentasi |
| 7       | Deployment layanan gratis          | Vercel / Neon sesuai ketersediaan                     | URL Aplikasi          |

**8.6 Technical Compliance Evidence**

**\[TAMBAHAN\]**

Agar pemenuhan checklist dapat dibuktikan, tim harus menyimpan dokumen dan bukti berikut:

| **Deliverable**      | **Lokasi / Bukti yang Disiapkan** |
|----------------------|-----------------------------------|
| UI/UX Mockup         | Figma                             |
| Frontend Source Code | GitHub Frontend Repository        |
| Backend Source Code  | GitHub Backend Repository         |
| API Documentation    | Swagger / OpenAPI                 |
| API Testing          | Postman Collection                |
| Database Schema      | SQL Migration / ERD               |
| Database Evidence    | PostgreSQL Neon                   |
| Validation Schema    | Source Code Joi                   |
| Error Handling       | Middleware dan API Test           |
| Deployment Evidence  | URL Frontend dan Backend          |
| Responsive Test      | Screenshot Desktop dan Mobile     |
| README               | Dokumentasi GitHub                |
| Integration Test     | Bukti pengujian FS, DS, dan AE    |

Matriks ini perlu diperiksa kembali terhadap dokumen Checklist Tech Stack resmi agar setiap persyaratan wajib dapat dipastikan terpenuhi.

**9. Strategi Pengujian (Testing Strategy)**

**9.1 Tujuan Pengujian**

**\[DIPERTAHANKAN – DIPERLUAS\]**

Pengujian dilakukan untuk memastikan aplikasi dapat digunakan sesuai kebutuhan operasional Sevenluck Apparel serta memenuhi persyaratan teknis Learning Path Full-Stack AI.

Pengujian mencakup:

- Fungsionalitas fitur.

- Validasi data.

- Perhitungan keuangan.

- Penyimpanan database.

- Komunikasi frontend dan backend.

- Integrasi Data Science.

- Integrasi Generative AI.

- Responsivitas tampilan.

- Penanganan kesalahan.

Pengujian dilakukan secara bertahap selama pengembangan dan dilanjutkan dengan pengujian menyeluruh pada minggu keempat.

**9.2 Jenis Pengujian**

| **Jenis Testing**       | **Tujuan**                                                     | **Tools / Metode**       |
|-------------------------|----------------------------------------------------------------|--------------------------|
| Unit Testing            | Menguji fungsi dan business logic individual                   | Automated Test           |
| API Testing             | Menguji endpoint, request, dan response                        | Postman                  |
| Integration Testing     | Menguji komunikasi frontend, backend, dan database             | Manual / Automated       |
| Validation Testing      | Menguji input valid dan tidak valid                            | Joi Schema Test          |
| Database Testing        | Memastikan integritas dan persistensi data                     | PostgreSQL               |
| UI Testing              | Memastikan antarmuka dan interaksi berjalan baik               | Browser Testing          |
| Responsive Testing      | Memastikan aplikasi dapat digunakan pada berbagai ukuran layar | Browser DevTools         |
| User Acceptance Testing | Menguji kesesuaian sistem dengan kebutuhan PIC                 | Demonstrasi dan Feedback |

**9.3 Test Scenario – Authentication**

**\[TAMBAHAN\]**

| **ID**     | **Skenario**                       | **Hasil yang Diharapkan**                                   |
|------------|------------------------------------|-------------------------------------------------------------|
| TC-AUTH-01 | Login dengan akun valid            | Pengguna berhasil masuk                                     |
| TC-AUTH-02 | Login dengan password salah        | Sistem menolak login                                        |
| TC-AUTH-03 | Mengakses endpoint tanpa token     | HTTP 401                                                    |
| TC-AUTH-04 | Mengakses informasi pengguna aktif | Data pengguna dikembalikan                                  |
| TC-AUTH-05 | Logout                             | Sesi atau token akses diakhiri sesuai mekanisme autentikasi |

**9.4 Test Scenario – Order Management**

| **ID**    | **Skenario**                                  | **Hasil yang Diharapkan**                    |
|-----------|-----------------------------------------------|----------------------------------------------|
| TC-ORD-01 | Membuat pesanan dengan data lengkap           | Data tersimpan                               |
| TC-ORD-02 | Membuat pesanan tanpa nama pelanggan          | Validasi gagal                               |
| TC-ORD-03 | Memasukkan quantity negatif                   | Data ditolak                                 |
| TC-ORD-04 | Memasukkan deadline sebelum tanggal pesanan   | Data ditolak                                 |
| TC-ORD-05 | Menambahkan lebih dari satu item              | Total dihitung dengan benar                  |
| TC-ORD-06 | Mencari pesanan berdasarkan nama              | Data sesuai ditemukan                        |
| TC-ORD-07 | Memfilter berdasarkan status                  | Data sesuai filter                           |
| TC-ORD-08 | Mengubah status Baru menjadi Diproses         | Perubahan tersimpan apabila syarat terpenuhi |
| TC-ORD-09 | Mengubah status Diproses menjadi Selesai      | Perubahan tersimpan                          |
| TC-ORD-10 | Melakukan transisi status tidak valid         | Sistem menolak perubahan                     |
| TC-ORD-11 | Melakukan refresh halaman                     | Data tetap tersedia                          |
| TC-ORD-12 | Menonaktifkan pesanan yang memiliki transaksi | Riwayat keuangan tetap terjaga               |

**9.5 Test Scenario – Payment Management**

**\[REVISI – SKENARIO VERIFIKASI PEMBAYARAN DITAMBAHKAN\]**

| **ID**    | **Skenario**                            | **Hasil yang Diharapkan**                  |
|-----------|-----------------------------------------|--------------------------------------------|
| TC-PAY-01 | Mencatat DP valid                       | Transaksi tersimpan                        |
| TC-PAY-02 | Mencatat nominal nol                    | Ditolak                                    |
| TC-PAY-03 | Mencatat nominal negatif                | Ditolak                                    |
| TC-PAY-04 | Mencatat DP Pending                     | Belum dihitung sebagai pembayaran diterima |
| TC-PAY-05 | Mengonfirmasi DP                        | Nominal masuk perhitungan                  |
| TC-PAY-06 | Mencatat pelunasan                      | Transaksi tersimpan                        |
| TC-PAY-07 | Total pembayaran mencapai total pesanan | Status Lunas                               |
| TC-PAY-08 | Pembayaran melebihi sisa tagihan        | Ditolak                                    |
| TC-PAY-09 | Pembayaran ditolak                      | Tidak masuk perhitungan                    |
| TC-PAY-10 | Memuat ulang halaman                    | Ringkasan pembayaran tetap konsisten       |

**9.6 Test Scenario – Invoice**

| **ID**    | **Skenario**                        | **Hasil yang Diharapkan**      |
|-----------|-------------------------------------|--------------------------------|
| TC-INV-01 | Membuka invoice pesanan valid       | Invoice tampil                 |
| TC-INV-02 | Membuka invoice dari ID tidak valid | HTTP 404                       |
| TC-INV-03 | Memeriksa total harga               | Sesuai pesanan                 |
| TC-INV-04 | Memeriksa pembayaran                | Sesuai transaksi terkonfirmasi |
| TC-INV-05 | Mencetak invoice                    | Layout cetak sesuai            |
| TC-INV-06 | Membuka kembali invoice yang sama   | Nomor invoice tetap konsisten  |

**9.7 Test Scenario – Data Science Integration**

**\[REVISI – PENAMBAHAN VALIDASI SUMBER DATA\]**

| **ID**   | **Skenario**                      | **Hasil yang Diharapkan**                   |
|----------|-----------------------------------|---------------------------------------------|
| TC-DS-01 | Import dataset historis           | Data berhasil disimpan                      |
| TC-DS-02 | Dataset mengandung nominal kosong | Data diidentifikasi                         |
| TC-DS-03 | Dataset memiliki duplikasi        | Duplikasi diidentifikasi                    |
| TC-DS-04 | Menghitung omzet tervalidasi      | Hasil sesuai dataset                        |
| TC-DS-05 | Menampilkan data historis         | Periode sesuai                              |
| TC-DS-06 | Menampilkan data operasional      | Data sesuai database                        |
| TC-DS-07 | Memilih source historical         | Data historis ditampilkan                   |
| TC-DS-08 | Memilih source operational        | Data operasional ditampilkan                |
| TC-DS-09 | Dataset belum tersedia            | Aplikasi tetap menampilkan data operasional |

**9.8 Test Scenario – Generative AI**

| **ID**   | **Skenario**                    | **Hasil yang Diharapkan**                          |
|----------|---------------------------------|----------------------------------------------------|
| TC-AI-01 | Input teks pesanan lengkap      | Informasi berhasil diekstrak                       |
| TC-AI-02 | Input teks tanpa nomor kontak   | Nomor kontak bernilai null                         |
| TC-AI-03 | Input teks tanpa deadline       | Deadline bernilai null                             |
| TC-AI-04 | Output tidak sesuai JSON schema | Backend menangani kegagalan                        |
| TC-AI-05 | AI mengalami timeout            | Sistem menampilkan pesan error                     |
| TC-AI-06 | AI service tidak tersedia       | Form manual tetap berfungsi                        |
| TC-AI-07 | PIC mengubah hasil ekstraksi    | Draft dapat diedit                                 |
| TC-AI-08 | PIC membatalkan hasil ekstraksi | Pesanan tidak tersimpan                            |
| TC-AI-09 | PIC mengonfirmasi dan menyimpan | Pesanan tersimpan dengan data yang sudah diperiksa |
| TC-AI-10 | Riwayat ekstraksi dibuka        | Informasi log dapat ditampilkan                    |

**9.9 Test Scenario – Responsive dan UX**

**\[DIPERTAHANKAN – DIPERLUAS\]**

| **ID**   | **Skenario**                     | **Hasil yang Diharapkan** |
|----------|----------------------------------|---------------------------|
| TC-UX-01 | Membuka dashboard di desktop     | Layout tampil normal      |
| TC-UX-02 | Membuka dashboard di mobile      | Layout menyesuaikan layar |
| TC-UX-03 | Membuka form pada smartphone     | Form dapat dioperasikan   |
| TC-UX-04 | Membuka daftar pesanan di mobile | Data tetap mudah dibaca   |
| TC-UX-05 | Menekan tombol Simpan            | Loading indicator muncul  |
| TC-UX-06 | Simpan berhasil                  | Toast sukses muncul       |
| TC-UX-07 | Simpan gagal                     | Pesan error muncul        |
| TC-UX-08 | Tidak ada data                   | Empty State muncul        |

**9.10 User Acceptance Testing (UAT)**

**\[TAMBAHAN\]**

Setelah seluruh fitur utama selesai, tim akan melakukan demonstrasi dan pengujian bersama PIC Sevenluck Apparel.

Alur pengujian:

1.  PIC membuka aplikasi.

2.  PIC mencoba membuat pesanan baru.

3.  PIC memeriksa daftar dan detail pesanan.

4.  PIC mencoba mengubah status pengerjaan.

5.  PIC mencatat simulasi pembayaran.

6.  PIC memeriksa perhitungan sisa tagihan.

7.  PIC mencoba membuat invoice.

8.  PIC melihat informasi dashboard.

9.  PIC memberikan penilaian dan feedback.

Indikator evaluasi:

- Kemudahan penggunaan.

- Kesesuaian fitur dengan proses operasional.

- Kejelasan informasi.

- Kemudahan pencatatan pesanan.

- Kemudahan memantau pembayaran.

- Kesesuaian laporan penjualan.

- Kendala yang ditemukan selama penggunaan.

Hasil UAT didokumentasikan sebagai bahan evaluasi dan penyempurnaan MVP.

**9.11 Dokumentasi Hasil Pengujian**

Setiap pengujian dicatat dalam spreadsheet bersama atau project management board.

Informasi yang disimpan:

| **Field**       | **Keterangan**                         |
|-----------------|----------------------------------------|
| Test ID         | Identitas pengujian                    |
| Test Scenario   | Skenario pengujian                     |
| Tester          | Penguji                                |
| Test Result     | Pass / Fail                            |
| Bug Description | Keterangan masalah                     |
| Priority        | Critical / High / Medium / Low         |
| Assigned To     | Penanggung jawab                       |
| Status          | Open / In Progress / Resolved / Retest |
| Evidence        | Screenshot atau bukti pengujian        |

Setelah perbaikan dilakukan, fitur harus diuji kembali untuk memastikan masalah sudah diselesaikan.

**10. Deployment & Infrastructure**

**10.1 Deployment Architecture**

**\[DIPERTAHANKAN – DIPERJELAS\]**

Aplikasi dikembangkan dengan frontend dan backend terpisah agar masing-masing layanan dapat dibangun dan dideploy secara independen.

| **Komponen** | **Teknologi / Layanan** | **Fungsi**                |
|--------------|-------------------------|---------------------------|
| Frontend     | Vercel                  | Hosting React Application |
| Backend      | Vercel                  | Hosting Express REST API (Serverless) |
| Database     | Neon PostgreSQL         | Persistent Database       |
| Repository   | GitHub                  | Source Code Management    |
| API Testing  | Postman                 | Pengujian API             |

Pilihan layanan hosting dapat disesuaikan dengan ketersediaan dan batasan free tier saat deployment.

**10.1.1 Diagram Deployment**

USER BROWSER

\|

v

VERCEL

(React + Vite)

\|

\| HTTPS REST API

v

VERCEL

(Node.js + Express, Serverless Function)

\|

+----------------------+

\| \|

v v

NEON POSTGRESQL AI SERVICE

(Database) (AE Integration)

\|

v

Operational Data

Historical Sales Data

AI Extraction Logs

**10.2 Environment Variables**

**\[REVISI – PEMISAHAN FRONTEND DAN BACKEND\]**

Contoh .env backend:

NODE_ENV=development

PORT=5000

DATABASE_URL=your_postgresql_connection_string

JWT_SECRET=your_jwt_secret

AI_API_KEY=your_ai_service_api_key

AI_SERVICE_URL=your_ai_service_endpoint

FRONTEND_URL=http://localhost:5173

Contoh .env frontend:

VITE_API_BASE_URL=http://localhost:5000/api/v1

Ketentuan:

1.  Secret key hanya berada di backend.

2.  File .env dimasukkan ke .gitignore.

3.  Repository hanya menyediakan .env.example.

4.  Frontend hanya menyimpan informasi konfigurasi publik yang diperlukan.

5.  Token dan credential tidak boleh dimasukkan ke source code.

6.  Production environment harus menggunakan domain dan konfigurasi yang telah ditentukan.

**10.3 Deployment Checklist**

**\[DIPERTAHANKAN – DIPERLUAS\]**

- Repository frontend tersedia di GitHub.

- Repository backend tersedia di GitHub.

- Database PostgreSQL sudah tersedia.

- Database migration berhasil.

- Environment variables sudah dikonfigurasi.

- CORS sudah diatur.

- Backend berhasil dideploy.

- Frontend berhasil dideploy.

- Backend dapat mengakses database.

- Frontend dapat mengakses API backend.

- API dapat digunakan melalui HTTPS.

- Authentication berjalan pada production.

- Data dapat disimpan secara persisten.

- Integrasi AI berhasil diuji apabila fitur tambahan dikerjakan.

- Dashboard berhasil mengambil data analytics.

- Pengujian dilakukan melalui browser desktop dan mobile.

- URL aplikasi dapat diakses untuk demonstrasi.

**10.4 Deployment Fallback**

**\[DIPERTAHANKAN – DIPERJELAS\]**

Apabila deployment layanan cloud mengalami kendala, tim harus menyiapkan demonstrasi menggunakan lingkungan lokal.

Fallback mencakup:

- Frontend berjalan melalui development server Vite.

- Backend berjalan melalui Node.js dan Express.

- Database menggunakan instance PostgreSQL yang dapat diakses tim.

- Dataset historis telah tersedia di database.

- Fitur utama dapat didemonstrasikan tanpa ketergantungan pada deployment publik.

Fitur AI yang memerlukan koneksi eksternal tetap bergantung pada ketersediaan layanan AI. Apabila tidak tersedia, demonstrasi dapat menggunakan alur manual.

**11. Keamanan, Privasi & Integritas Data**

\[TAMBAHAN – PENEGASAN PERSYARATAN\]

**11.1 Authentication Security**

- Password disimpan menggunakan bcrypt.

- Tidak terdapat registrasi publik.

- Endpoint internal dilindungi middleware autentikasi.

- Token memiliki masa berlaku.

- JWT_SECRET disimpan pada environment variable.

- Token dan password tidak dicatat dalam log.

**11.2 Database Security**

- Query menggunakan parameterized query.

- Data yang diterima selalu melalui validasi.

- Penggunaan foreign key untuk menjaga relasi.

- Penggunaan database transaction untuk operasi multi-tabel.

- Data transaksi tidak dihapus secara permanen melalui proses normal.

- Akses database menggunakan credential khusus aplikasi.

**11.3 Data Privacy**

Berdasarkan batasan yang disampaikan dalam wawancara Sevenluck Apparel:

- Informasi harga pemasok tidak termasuk dalam dataset aplikasi.

- Informasi kontak pelanggan hanya digunakan untuk kebutuhan pesanan.

- Data historis yang digunakan untuk demo publik perlu disamarkan.

- Teks WhatsApp tidak disimpan secara permanen tanpa kebutuhan dan persetujuan yang sesuai.

- Data yang tidak relevan dengan proyek tidak boleh dikumpulkan.

**11.4 Data Integrity**

Sistem memastikan:

- Total harga dihitung berdasarkan rincian item.

- Pembayaran dihitung berdasarkan transaksi terkonfirmasi.

- Status pembayaran sesuai dengan total pembayaran.

- Pesanan terhubung dengan item dan riwayat status.

- Data historis memiliki status validasi.

- Hasil AI diperiksa sebelum menjadi data pesanan operasional.

- Perubahan transaksi dapat ditelusuri.

**12. Alur Kolaborasi, Pembagian Kerja & Roadmap Eksekusi**

**12.1 Strategi Git & Repository**

**\[DIPERTAHANKAN – WORKFLOW DIPERJELAS\]**

Pengembangan aplikasi menggunakan Git dan GitHub sebagai sarana pengelolaan kode serta kolaborasi antaranggota tim Full-Stack.

**A. Struktur Repository**

Direkomendasikan menggunakan dua repository terpisah.

A26-CS180/

│

├── sevenluck-frontend/

│ └── React + Vite

│

└── sevenluck-backend/

└── Node.js + Express

Alasan pemisahan:

- Memudahkan pengelolaan source code frontend dan backend.

- Memudahkan proses deployment.

- Mengurangi konflik dependensi.

- Memudahkan code review.

- Memungkinkan proses pengembangan secara paralel.

Dokumen API Contract, ERD, dan panduan integrasi dapat disimpan di repository dokumentasi bersama atau folder dokumentasi yang disepakati tim.

**B. Branching Strategy**

main

\|

v

dev

\|

+-- feat/order-form

\|

+-- feat/order-api

\|

+-- feat/payment-management

\|

+-- feat/invoice

\|

+-- feat/analytics

\|

+-- feat/ai-extraction

Keterangan:

| **Branch** | **Fungsi**                           |
|------------|--------------------------------------|
| main       | Versi stabil dan production          |
| dev        | Integrasi fitur dari seluruh anggota |
| feat/\*    | Pengerjaan fitur individual          |
| fix/\*     | Perbaikan bug                        |
| docs/\*    | Perubahan dokumentasi                |

**C. Aturan Kolaborasi**

1.  Setiap anggota mengerjakan fitur melalui branch masing-masing.

2.  Setiap fitur harus melewati Pull Request sebelum digabungkan.

3.  Perubahan harus diperiksa oleh anggota lain.

4.  Branch main hanya menerima versi yang sudah stabil.

5.  Conflict harus diselesaikan sebelum merge.

6.  Commit message harus menjelaskan perubahan yang dilakukan.

Contoh commit:

feat: add new order form

fix: validate payment amount

refactor: separate order service

docs: update API specification

**D. Code Review**

Minimal satu anggota lain harus meninjau perubahan sebelum merge.

Hal yang diperiksa:

- Kesesuaian fitur dengan PRD.

- Konsistensi struktur kode.

- Validasi input.

- Penanganan error.

- Integrasi API.

- Keamanan informasi sensitif.

- Tidak adanya credential atau secret yang ikut terunggah.

**12.2 Pembagian Fokus Tim Full-Stack**

**\[DIPERTAHANKAN – PEMBAGIAN PEKERJAAN DIPERJELAS\]**

**A. Kevin Firmansyah – AI Full-Stack Developer**

Fokus pekerjaan:

- Merancang database dan relasi tabel.

- Mengembangkan backend menggunakan Express.

- Membuat REST API.

- Mengimplementasikan Joi validation.

- Mengembangkan business logic pesanan dan pembayaran.

- Menangani integrasi database.

- Mengimplementasikan authentication.

- Menghubungkan layanan AI ke backend bersama anggota lainnya.

**B. Agung Sedayu – AI Full-Stack Developer**

Fokus pekerjaan:

- Mengembangkan frontend menggunakan React.

- Menyiapkan struktur halaman dan komponen.

- Mengimplementasikan desain Figma.

- Mengembangkan form pencatatan pesanan.

- Mengembangkan daftar pesanan dan pencarian.

- Mengembangkan invoice preview.

- Mengimplementasikan dashboard.

- Mengintegrasikan frontend dengan API menggunakan Axios.

**C. Pembagian Kepemilikan Fitur**

| **Fitur**              | **PIC Utama**   | **Reviewer / Integrator** |
|------------------------|-----------------|---------------------------|
| Database Schema        | Kevin           | Agung                     |
| Authentication Backend | Kevin           | Agung                     |
| Orders API             | Kevin           | Agung                     |
| Order Form             | Agung           | Kevin                     |
| Order List & Filter    | Agung           | Kevin                     |
| Payment API            | Kevin           | Agung                     |
| Payment Interface      | Agung           | Kevin                     |
| Invoice Generation     | Kevin           | Agung                     |
| Invoice Preview UI     | Agung           | Kevin                     |
| Analytics API          | Kevin           | DS Team                   |
| Dashboard Interface    | Agung           | DS Team                   |
| AI Backend Proxy       | Kevin           | AE Team                   |
| AI Draft Interface     | Agung           | AE Team                   |
| Deployment             | Kevin dan Agung | Seluruh anggota           |

Pembagian tersebut merupakan usulan pembagian PIC dan tidak membatasi anggota lain untuk membantu modul yang sedang dikerjakan.

**12.3 Sinkronisasi Lintas Learning Path**

**\[TAMBAHAN – MEMPERKUAT INTEGRASI ANTARDIVISI\]**

Selain pembagian pekerjaan Full-Stack, diperlukan kesepakatan integrasi dengan tim Data Science dan Next-Gen AI.

| **Divisi**   | **Input yang Diterima FS**               | **Output yang Diberikan FS**                          |
|--------------|------------------------------------------|-------------------------------------------------------|
| Data Science | Dataset historis dan data dictionary     | Format database dan kebutuhan integrasi analytics     |
| Next-Gen AI  | Format output JSON dan layanan ekstraksi | Endpoint, validasi, serta format request AI           |
| Full-Stack   | Kebutuhan produk dan kontrak integrasi   | Aplikasi ERP yang mengintegrasikan hasil kedua divisi |

**A. Sinkronisasi dengan Data Science**

Sebelum integrasi:

- Menentukan struktur CSV.

- Menentukan definisi data dan kolom.

- Menentukan aturan data cleaning.

- Memastikan nominal dan tanggal sesuai.

- Menentukan metrik penjualan.

- Memastikan informasi anomali tetap tersedia.

Hasil akhirnya:

- Dataset siap diimpor.

- Data dictionary tersedia.

- Endpoint analytics dapat diuji.

- Grafik dashboard sesuai dengan data sumber.

**B. Sinkronisasi dengan Next-Gen AI**

Sebelum integrasi:

- Menentukan endpoint layanan AI.

- Menentukan format input teks.

- Menentukan JSON schema output.

- Menentukan field yang boleh bernilai null.

- Menentukan error response.

- Menentukan batas waktu pemrosesan.

- Menentukan format metadata model.

Hasil akhirnya:

- AI extraction dapat diakses melalui backend.

- Output berhasil divalidasi.

- Riwayat ekstraksi tersimpan.

- Hasil AI dapat digunakan sebagai draft formulir.

**12.4 Roadmap Eksekusi 4 Minggu**

**\[DIPERTAHANKAN – URUTAN DISESUAIKAN DENGAN DEPENDENSI FITUR\]**

Roadmap ini mengikuti target pengerjaan dalam Project Plan, yaitu MVP selesai pada periode 20 November–11 Desember 2026, dengan target alur utama berjalan pada akhir minggu ketiga.

**Four-Week Development Roadmap**

1.  **Minggu 1 – System Foundation & Planning**

20 November 2026

**Full-Stack:**

- Finalisasi PRD dan kebutuhan MVP.

- Menentukan ERD dan database schema.

- Finalisasi API Contract.

- Menyiapkan repository GitHub.

- Setup React, Vite, Tailwind.

- Setup Node.js dan Express.

- Menyiapkan PostgreSQL Neon.

- Membuat mockup Figma.

**Kolaborasi DS:**

- Memastikan struktur dataset historis.

- Menyetujui data dictionary.

- Mendefinisikan metrik dashboard.

**Kolaborasi AE:**

- Menyepakati JSON schema.

- Menentukan alur ekstraksi AI.

- Menentukan format request dan response.

**Target hasil:** fondasi teknis, desain UI/UX, database awal, dan API Contract tersedia.

2.  **Minggu 2 – Core Feature Development**

27 November 2026

**Full-Stack:**

- Implementasi Authentication.

- Pengembangan Orders API.

- Form pencatatan pesanan.

- Daftar pesanan.

- Pencarian dan filter.

- Pembaruan status.

- Payment API dan antarmuka pembayaran.

- Validasi menggunakan Joi.

**Kolaborasi DS:**

- Menerima dataset yang sudah dibersihkan.

- Memeriksa kesesuaian struktur data.

**Kolaborasi AE:**

- Menerima prototipe ekstraksi.

- Menguji output JSON.

**Target hasil:** fitur utama pencatatan dan pengelolaan pesanan mulai berfungsi.

3.  **Minggu 3 – Integration & MVP Completion**

4 Desember 2026

**Full-Stack:**

- Menyelesaikan fitur invoice.

- Menyelesaikan dashboard.

- Membuat analytics endpoint.

- Mengimpor data historis.

- Menghubungkan seluruh halaman dengan backend.

- Mengintegrasikan AI proxy apabila core MVP sudah berjalan.

- Melakukan integration testing awal.

- Menyiapkan dokumentasi API.

**Kolaborasi DS:**

- Menghubungkan hasil analisis dengan dashboard.

- Memvalidasi kesesuaian grafik.

**Kolaborasi AE:**

- Menghubungkan layanan AI dengan backend.

- Menguji hasil ekstraksi melalui form.

**Target hasil:** seluruh alur inti dari pencatatan pesanan sampai visualisasi penjualan berjalan dan dapat didemonstrasikan.

4.  **Minggu 4 – Quality Assurance & Finalization**

Sampai 11 Desember 2026

**Full-Stack:**

- Pengujian menyeluruh.

- Memperbaiki bug.

- Menguji input tidak valid.

- Menguji perhitungan pembayaran.

- Menguji kestabilan database.

- Melakukan deployment.

- Menyusun README dan dokumentasi API.

**Kolaborasi DS:**

- Pemeriksaan ulang kualitas data.

- Verifikasi hasil visualisasi.

**Kolaborasi AE:**

- Pengujian teks lengkap dan tidak lengkap.

- Pengujian error layanan AI.

- Evaluasi hasil ekstraksi.

**Seluruh anggota:**

- Menyusun dokumentasi penggunaan.

- Menyiapkan demonstrasi.

- Melakukan UAT bersama PIC apabila jadwal memungkinkan.

**Target hasil:** MVP telah melalui pengujian, bug prioritas diperbaiki, dokumentasi tersedia, dan sistem siap didemonstrasikan.

**Catatan:** tanggal pada roadmap merupakan milestone yang disederhanakan dari Project Plan. Untuk jadwal harian dan deadline internal, tim tetap perlu menggunakan papan tugas bersama.

**13. Risiko & Mitigasi (Risk Management)**

**13.1 Identifikasi Risiko**

**\[DIPERTAHANKAN – DIPERLUAS\]**

| **Risiko**                                           | **Dampak**                        | **Mitigasi**                                         | **Penanggung Jawab** |
|------------------------------------------------------|-----------------------------------|------------------------------------------------------|----------------------|
| Data historis mengandung nominal kosong atau janggal | Dashboard berpotensi tidak akurat | Data cleaning, validasi, dan penandaan anomali       | Tim DS               |
| Integrasi frontend dan backend gagal                 | Fitur tidak dapat digunakan       | API Contract dan integration testing sejak awal      | Tim FS               |
| Database mengalami kegagalan koneksi                 | Data tidak dapat diakses          | Database health check dan pengujian berkala          | Tim FS               |
| Layanan AI timeout                                   | Ekstraksi tidak berhasil          | Timeout, retry sesuai kebutuhan, dan fallback manual | Tim AE dan FS        |
| Output AI tidak sesuai schema                        | Draft pesanan tidak akurat        | JSON validation dan pemeriksaan pengguna             | Tim AE dan FS        |
| Deployment gagal                                     | Aplikasi tidak dapat diakses      | Menyiapkan environment localhost                     | Tim FS               |
| Konflik Git                                          | Integrasi kode terganggu          | Branching strategy dan code review                   | Tim FS               |
| Scope berkembang di luar MVP                         | Target empat minggu terhambat     | Mengikuti prioritas core MVP                         | Seluruh anggota      |
| Informasi pelanggan terekspos                        | Risiko pelanggaran privasi        | Masking dan pembatasan akses data                    | Seluruh anggota      |
| Anggota mengalami kendala pengerjaan                 | Modul tertunda                    | Pembagian PIC dan dokumentasi progres                | Seluruh anggota      |

**13.2 Mitigasi Khusus Integrasi**

**A. Database**

- Migration harus disimpan dalam repository.

- Perubahan schema wajib dikomunikasikan.

- Dataset demo menggunakan data yang telah diizinkan.

- Seluruh data penting harus mempunyai prosedur pencadangan yang sesuai kemampuan hosting.

**B. AI**

- Tidak menjadikan AI sebagai satu-satunya jalur pencatatan.

- Menyiapkan hasil ekstraksi sebagai draft.

- Memvalidasi response sebelum digunakan.

- Membatasi informasi pribadi dalam log.

- Menyiapkan skenario demo manual jika layanan AI gagal.

**C. Data Science**

- Menetapkan satu versi dataset yang disepakati.

- Menyimpan dokumentasi proses cleaning.

- Memisahkan data verified dan unverified.

- Melakukan pemeriksaan silang hasil visualisasi.

**14. Deliverables & Definition of Done**

**14.1 Hasil Akhir yang Harus Dihasilkan**

**\[DIPERTAHANKAN – DIPERJELAS\]**

Hasil akhir pengembangan MVP Sevenluck ERP mencakup:

| **No.** | **Deliverable**       | **Deskripsi**                                                |
|---------|-----------------------|--------------------------------------------------------------|
| 1       | Web Application       | Sistem Manajemen Pesanan dan Pencatatan Penjualan            |
| 2       | Frontend Source Code  | Aplikasi React + Vite                                        |
| 3       | Backend Source Code   | REST API menggunakan Node.js + Express                       |
| 4       | Database Schema       | ERD, migration, dan struktur PostgreSQL                      |
| 5       | API Documentation     | Kontrak dan dokumentasi endpoint                             |
| 6       | Order Management      | Pencatatan, daftar, pencarian, dan status pesanan            |
| 7       | Payment Management    | Pencatatan DP dan pelunasan                                  |
| 8       | Invoice Management    | Invoice sederhana yang dapat dicetak                         |
| 9       | Sales Dashboard       | Visualisasi performa penjualan                               |
| 10      | Data Integration      | Hasil pengolahan data historis                               |
| 11      | AI Integration        | Fitur ekstraksi teks pesanan jika fitur inti telah terpenuhi |
| 12      | Testing Documentation | Hasil pengujian dan perbaikan                                |
| 13      | README                | Panduan instalasi dan deployment                             |
| 14      | User Guide            | Panduan penggunaan aplikasi                                  |
| 15      | Deployment URL        | Alamat aplikasi untuk demonstrasi                            |

**14.2 Definition of Done per Modul**

**\[TAMBAHAN\]**

Sebuah modul tidak dapat dinyatakan selesai hanya karena desain frontend sudah dibuat.

Modul dianggap selesai apabila:

1.  Antarmuka sudah tersedia.

2.  Frontend sudah terhubung ke backend.

3.  Endpoint sudah berfungsi.

4.  Validasi input berjalan.

5.  Data tersimpan dengan benar di database.

6.  Error handling berjalan.

7.  Pengujian berhasil.

8.  Tidak terdapat bug kritis yang belum terselesaikan.

9.  Dokumentasi teknis tersedia.

Contoh Definition of Done untuk Order Management:

- PIC dapat membuat pesanan baru.

- Data pesanan tersimpan ke PostgreSQL.

- Daftar pesanan menampilkan data terbaru.

- Pencarian dapat menemukan pesanan yang tepat.

- Status pesanan dapat diperbarui.

- Riwayat status tersimpan.

- Data tetap tersedia setelah halaman dimuat ulang.

- Input yang tidak valid ditolak.

- Tidak ada perubahan data tanpa tindakan pengguna.

**14.3 Final MVP Acceptance Checklist**

**\[TAMBAHAN\]**

Berikut checklist yang dapat digunakan sebelum aplikasi didemonstrasikan.

**Core Business Functionality**

- Pengguna dapat login.

- Pengguna dapat mencatat pesanan.

- Pesanan mempunyai nomor unik.

- Pengguna dapat melihat daftar pesanan.

- Pengguna dapat mencari dan memfilter pesanan.

- Pengguna dapat melihat detail pesanan.

- Pengguna dapat memperbarui status pengerjaan.

- Riwayat status dapat ditelusuri.

- Pengguna dapat mencatat DP.

- Pengguna dapat mencatat pelunasan.

- Status pembayaran dihitung dengan benar.

- Invoice dapat dibuat dan dicetak.

- Dashboard dapat menampilkan informasi penjualan.

**Technical Requirements**

- Frontend dan backend terpisah.

- Frontend menggunakan Vite.

- Backend menggunakan Express.

- Komunikasi API menggunakan Axios.

- Validasi backend menggunakan Joi.

- Data tersimpan secara persisten.

- Database memiliki relasi yang sesuai.

- Error handling tersedia.

- API terdokumentasi.

- Repository GitHub tersedia.

- Aplikasi dapat diakses secara online.

**Cross-Learning Path Integration**

- Dataset historis telah diterima dan diperiksa.

- Hasil Data Science tampil pada dashboard.

- Data historis dan operasional dapat dibedakan.

- Kontrak API dengan AE telah disepakati.

- Layanan AI diakses melalui backend apabila fitur sudah diintegrasikan.

- Riwayat hasil ekstraksi AI tersimpan apabila fitur sudah diintegrasikan.

**Final Quality Assurance**

- Pengujian input valid telah dilakukan.

- Pengujian input tidak valid telah dilakukan.

- Pengujian pembayaran telah dilakukan.

- Pengujian invoice telah dilakukan.

- Pengujian dashboard telah dilakukan.

- Pengujian mobile dan desktop telah dilakukan.

- Bug prioritas telah diperbaiki.

- README tersedia.

- User guide tersedia.

- Dokumentasi demonstrasi tersedia.

**15. Pengembangan Masa Depan (Future Development)**

Bagian ini merupakan gambaran kemungkinan perluasan produk setelah MVP selesai dan kebutuhan tambahan telah divalidasi bersama Sevenluck Apparel.

**\[DIPERTAHANKAN – DISESUAIKAN DENGAN KONSEP ERP\]**

**Phase 1 – Core Operational ERP**

MVP

Fokus pada pengelolaan aktivitas operasional utama.

Modul:

- Order Management.

- Payment Management.

- Invoice Management.

- Sales Dashboard.

- Basic Analytics.

- AI Order Extraction.

**Phase 2 – Customer Relationship Management**

Pengembangan pengelolaan pelanggan yang lebih komprehensif.

Fitur:

- Database pelanggan terpusat.

- Riwayat pembelian.

- Segmentasi pelanggan.

- Analisis pelanggan.

- Customer activity history.

**Phase 3 – Inventory Management**

Pengembangan sistem pengelolaan inventaris bahan baku dan produk.

Fitur:

- Manajemen stok bahan.

- Kategori bahan.

- Stok masuk dan keluar.

- Minimum stock alert.

- Riwayat penggunaan bahan.

**Phase 4 – Production Management**

Pengelolaan aktivitas pengerjaan pesanan.

Fitur:

- Production workflow.

- Penjadwalan produksi.

- Progress monitoring.

- Prioritas pengerjaan.

- Monitoring pesanan yang mendekati deadline.

**Phase 5 – Supplier & Procurement Management**

Pengelolaan pembelian dan pemasok.

Fitur:

- Data supplier.

- Purchase order.

- Pencatatan pembelian.

- Pemantauan biaya bahan baku.

- Riwayat pembelian.

**Phase 6 – Advanced Business Intelligence**

Pengembangan analisis bisnis menggunakan data yang sudah terkumpul.

Fitur:

- Analisis tren penjualan.

- Perbandingan performa bulanan.

- Analisis kategori produk.

- Prediksi kebutuhan bahan.

- Forecasting penjualan jika data sudah memadai.

**Phase 7 – External Business Integration**

Pengembangan integrasi dengan layanan eksternal.

Fitur:

- WhatsApp Business API.

- Payment Gateway.

- Integrasi marketplace.

- Pengiriman invoice otomatis.

- Notifikasi status pesanan.

Pengembangan tahap lanjutan dilakukan berdasarkan kebutuhan nyata, kesiapan data, dan prioritas bisnis Sevenluck Apparel.

**16. Ringkasan Perubahan dan Perbaikan dari PRD Awal**

Bagian berikut adalah daftar khusus untuk membantu kamu mengetahui bagian mana yang benar-benar berubah. Tabel ini merupakan *revision log* dan bisa ditempatkan di akhir dokumen kerja, atau dihapus dari dokumen PRD final setelah revisi selesai.

| **No.** | **Lokasi / Bagian**             | **Jenis**     | **Perubahan yang Dilakukan**                                             |
|---------|---------------------------------|---------------|--------------------------------------------------------------------------|
| 1       | 1.1 Problem Statement           | Dipertahankan | Mempertahankan hasil wawancara dan contoh pesanan yang terlewat.         |
| 2       | 1.3 Product Goals               | Revisi        | Tujuan bisnis diperjelas dan dikelompokkan.                              |
| 3       | 1.4 Success Metrics             | Tambahan      | Menentukan kriteria keberhasilan produk.                                 |
| 4       | 2.1 Product Scope               | Revisi        | Memisahkan core MVP, fitur tambahan, dan future scope.                   |
| 5       | 2.2 Development Priority        | Tambahan      | Membuat tingkat prioritas pengembangan.                                  |
| 6       | 3.1 System Architecture         | Revisi        | Memperjelas peran FS, DS, dan AE.                                        |
| 7       | 3.2 Tech Stack                  | Revisi        | Menetapkan pilihan final teknologi yang sebelumnya masih alternatif.     |
| 8       | 3.3 Backend Structure           | Tambahan      | Menentukan struktur direktori backend.                                   |
| 9       | 3.4 Frontend Structure          | Tambahan      | Menentukan struktur direktori frontend.                                  |
| 10      | FR-00 Authentication            | Tambahan      | Menambahkan autentikasi dan proteksi endpoint.                           |
| 11      | FR-01 Order Form                | Revisi        | Melengkapi rumus total harga dan validasi.                               |
| 12      | FR-02 Order Management          | Revisi        | Menambahkan aturan transisi status dan riwayat status.                   |
| 13      | FR-03 Payment Management        | Revisi        | Memisahkan status transaksi dan status pembayaran pesanan.               |
| 14      | FR-03 Payment Logic             | Revisi        | Mengubah sumber perhitungan pembayaran menjadi transaksi Confirmed.      |
| 15      | FR-04 Invoice                   | Revisi        | Menetapkan mekanisme dynamic invoice untuk MVP.                          |
| 16      | FR-05 Analytics                 | Revisi        | Memisahkan Total Order Value, Payment Received, dan Outstanding Payment. |
| 17      | FR-05 DS Integration            | Revisi        | Menggunakan CSV tervalidasi yang diimpor ke PostgreSQL.                  |
| 18      | FR-06 Generative AI             | Revisi        | Memperjelas validasi JSON dan perlindungan data pelanggan.               |
| 19      | FR-06 AI History                | Revisi        | Membatasi penyimpanan teks mentah WhatsApp.                              |
| 20      | 5\. Database                    | Revisi        | Memperbaiki relasi dan sumber kebenaran data pembayaran.                 |
| 21      | 5\. Database                    | Tambahan      | Menambahkan tabel users dan order_status_history.                        |
| 22      | 5\. Database                    | Tambahan      | Menambahkan indexing dan database transaction.                           |
| 23      | 6\. API                         | Revisi        | Menambahkan autentikasi dan memperbaiki endpoint pembayaran.             |
| 24      | 6\. API Contract                | Revisi        | Menyatukan format response dan kontrak integrasi DS/AE.                  |
| 25      | 6\. Validation                  | Revisi        | Memperjelas schema validation.                                           |
| 26      | 6.7 Error Handling              | Tambahan      | Menstandarkan error response backend.                                    |
| 27      | 7\. Non-Functional Requirements | Revisi        | Memperjelas keamanan, reliability, dan performance.                      |
| 28      | 7\. UI/UX                       | Revisi        | Menyesuaikan navigasi dengan modul yang benar-benar ada di MVP.          |
| 29      | 7\. UI Components               | Tambahan      | Menentukan komponen UI yang dibutuhkan.                                  |
| 30      | 8\. Technical Compliance        | Revisi        | Menambahkan bukti implementasi untuk setiap checklist.                   |
| 31      | 9\. Testing                     | Revisi        | Memperluas test scenario untuk pembayaran, AI, dan Data Science.         |
| 32      | 9\. UAT                         | Tambahan      | Menambahkan pengujian bersama PIC.                                       |
| 33      | 10\. Deployment                 | Revisi        | Memisahkan konfigurasi frontend dan backend.                             |
| 34      | 11\. Security & Privacy         | Tambahan      | Membuat bagian khusus keamanan dan privasi.                              |
| 35      | 12\. Team Collaboration         | Revisi        | Memperjelas pembagian pekerjaan dan integrasi lintas divisi.             |
| 36      | 12\. Roadmap                    | Revisi        | Menyesuaikan dependensi pengembangan dan prioritas fitur.                |
| 37      | 13\. Risk Management            | Revisi        | Menambahkan risiko integrasi data dan AI.                                |
| 38      | 14\. Definition of Done         | Tambahan      | Menentukan kapan sebuah fitur benar-benar selesai.                       |
| 39      | 14\. Acceptance Checklist       | Tambahan      | Membuat checklist penerimaan MVP.                                        |
| 40      | 15\. Future Development         | Revisi        | Menyusun roadmap perluasan ERP.                                          |

**17. Keputusan yang Harus Difinalisasi Sebelum Coding**

Ada beberapa keputusan dalam PRD revisi yang belum boleh dianggap final sebelum dikonfirmasi.

| **No.** | **Keputusan**                                                | **Status**                           |
|---------|--------------------------------------------------------------|--------------------------------------|
| 1       | PostgreSQL Neon dan driver pg                                | Rekomendasi untuk disepakati tim     |
| 2       | Penggunaan Authentication untuk pengguna internal            | Rekomendasi                          |
| 3       | DP minimal 50% sebagai syarat masuk Diproses                 | Perlu konfirmasi PIC                 |
| 4       | Invoice menggunakan dynamic generation                       | Rekomendasi untuk MVP                |
| 5       | Data pelanggan disimpan langsung dalam pesanan               | Rekomendasi untuk MVP                |
| 6       | Transaksi Pending tidak dihitung sebagai pembayaran diterima | Aturan yang direkomendasikan         |
| 7       | Penghapusan pesanan menggunakan soft delete                  | Rekomendasi                          |
| 8       | Dataset DS diimpor ke PostgreSQL                             | Perlu disepakati dengan DS           |
| 9       | JSON schema AI                                               | Perlu disepakati dengan AE           |
| 10      | Penyimpanan teks mentah WhatsApp                             | Perlu memperhatikan izin dan privasi |

**18. Penutup**

PRD ini menjadi dokumen acuan teknis untuk pengembangan Sevenluck ERP dari sisi Learning Path AI Full-Stack Developer.

Pengembangan difokuskan pada penyediaan aplikasi web yang dapat membantu Sevenluck Apparel dalam mengelola pesanan pelanggan, mencatat transaksi pembayaran, membuat invoice, dan memantau performa penjualan.

Seluruh implementasi mengikuti pendekatan modular dengan pemisahan frontend dan backend, penggunaan REST API, database relasional, serta integrasi dengan hasil pengolahan Data Science dan layanan Generative AI.

Dokumen ini juga menjadi dasar koordinasi lintas Learning Path sehingga pengembangan aplikasi dapat berjalan secara terstruktur, konsisten, dan sesuai target MVP Capstone Asah 2026.
