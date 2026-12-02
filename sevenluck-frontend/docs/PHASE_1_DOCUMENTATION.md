# Dokumentasi Fase 1 — Authentication & Order Management

**Proyek:** Sevenluck ERP — Frontend  
**Tim:** A26-CS180 — Mitra Sevenluck Apparel  
**Program:** Capstone Project Asah 2026 (Dicoding & GoTo)  
**Cakupan rilis:** Fase 1 — FR-00 Authentication, FR-01 Order Form Multi-Item, FR-02 Order Management  
**Versi aplikasi:** `0.1.0`  
**Status:** Implementasi frontend selesai; integrasi E2E live menunggu penyelesaian endpoint backend.

---

## 1. Ringkasan Cakupan Fase 1

Fase 1 mengubah kerangka aplikasi dari Fase 0 menjadi alur kerja operasional yang dapat dipakai staf internal Sevenluck Apparel. Fokus fase ini adalah autentikasi internal, pencatatan pesanan multi-item, serta pengelolaan daftar, detail, status, dan riwayat pesanan.

### 1.1 Matriks Cakupan

| Kebutuhan | Implementasi utama | Status |
|---|---|---|
| **FR-00 Authentication** | `AuthProvider`, `LoginPage`, `ProtectedRoute`, `PublicOnlyRoute`, Axios interceptor `401` | Selesai di frontend |
| **FR-01 Order Form Multi-Item** | `OrderForm`, `CreateOrderPage`, `EditOrderPage`, `useFieldArray`, `size_breakdown`, validasi & mapping error server | Selesai di frontend |
| **FR-02 Order Management** | `OrdersPage`, `OrdersTable`, `OrdersMobileList`, `OrderDetailPage`, `OrderStatusCard`, `OrderStatusTimeline`, soft delete | Selesai di frontend |
| **Integrasi API live** | Service dan TanStack Query hook sudah terhubung ke kontrak endpoint aktual | Menunggu endpoint backend selesai |
| **Uji E2E live** | Skenario QA sudah disusun pada Bagian 6 | `Pending E2E - Menunggu Backend` |

### 1.2 Peta Route Aktual

| Route | Halaman | Guard | Keterangan |
|---|---|---|---|
| `/login` | `LoginPage` | `PublicOnlyRoute` | Hanya untuk tamu; pengguna yang sudah login diarahkan ke `/dashboard`. |
| `/` | — | `ProtectedRoute` | Redirect ke `/dashboard`. |
| `/dashboard` | `DashboardPage` | `ProtectedRoute` | Halaman dashboard. |
| `/orders` | `OrdersPage` | `ProtectedRoute` | Daftar, pencarian, filter, sorting, pagination, dan soft delete. |
| `/orders/new` | `CreateOrderPage` | `ProtectedRoute` | Form pesanan baru multi-item. |
| `/orders/:id` | `OrderDetailPage` | `ProtectedRoute` | Detail pesanan, status, pembayaran, riwayat, dan aksi nonaktifkan. |
| `/orders/:id/edit` | `EditOrderPage` | `ProtectedRoute` | Form edit dengan data awal dari detail pesanan. |
| `/payments` | `PaymentsPage` | `ProtectedRoute` | Halaman pembayaran (di luar cakupan implementasi Fase 1). |
| `/invoices` | `InvoicesPage` | `ProtectedRoute` | Daftar invoice (di luar cakupan implementasi Fase 1). |
| `/invoices/:orderId` | `InvoicePreviewPage` | `ProtectedRoute` | Pratinjau invoice (di luar cakupan implementasi Fase 1). |
| `/analytics` | `AnalyticsPage` | `ProtectedRoute` | Analytics (di luar cakupan implementasi Fase 1). |
| `/guide` | `GuidePage` | `ProtectedRoute` | Panduan pengguna. |
| `*` | `NotFoundPage` | — | Halaman 404 untuk path tidak dikenal. |

### 1.3 Di Luar Cakupan Fase 1

- Registrasi publik. Akun internal dibuat/dikelola oleh admin; tidak ada halaman registrasi di frontend.
- CRUD pembayaran dan invoice. Halaman Payments/Invoices masih berupa halaman terpisah dan belum menjadi bagian implementasi Fase 1.
- Panel ekstraksi pesanan dari WhatsApp. `CreateOrderPage` hanya menyediakan slot UI bertanda **Fase 4** yang sengaja dinonaktifkan.
- Grafik analytics dan laporan penjualan.
- Automated test framework. Verifikasi saat ini memakai build produksi, inspeksi kode, dan smoke test browser dengan mock API.

### 1.4 Alur Besar Aplikasi

```text
Browser
  └─ main.jsx
      ├─ QueryClientProvider (retry: 1, refetchOnWindowFocus: false)
      ├─ Toaster (Sonner)
      └─ App.jsx
          └─ BrowserRouter
              └─ AuthProvider
                  ├─ memverifikasi token tersimpan via GET /auth/me
                  ├─ mendengarkan event 401 global
                  └─ AppRoutes
                      ├─ PublicOnlyRoute → /login
                      └─ ProtectedRoute → MainLayout
                          └─ Orders / Detail / Form / halaman lain
```

---

## 2. Peta Integrasi API Aktual

### 2.1 Konfigurasi Dasar

| Item | Nilai aktual | Berkas |
|---|---|---|
| Base URL | `VITE_API_BASE_URL` atau fallback `/api/v1` | `src/services/api.js` |
| Nilai `.env.example` | `http://localhost:5055/api/v1` | `.env.example` |
| Proxy development | `/api` → `http://localhost:5055` | `vite.config.js` |
| Timeout | `15000` ms | `src/services/api.js` |
| Header default | `Content-Type: application/json` | `src/services/api.js` |
| Penyimpanan token | `localStorage` key `sevenluck_token` | `src/services/api.js` |
| Event sesi berakhir | `sevenluck:unauthorized` | `src/services/api.js` |

Seluruh request otomatis mendapat header `Authorization: Bearer <token>` melalui request interceptor apabila token tersedia.

### 2.2 Endpoint Autentikasi

| Endpoint | Method | Service Function | TanStack Query Hook | Cache / Penanganan |
|---|---|---|---|---|
| `/auth/login` | `POST` | `login(credentials)` di `src/services/auth.service.js` | Tidak memakai `useQuery`; dipanggil melalui `AuthContext.login()` | Menyimpan token, `queryClient.clear()`, mengisi `user`, lalu redirect. `401` dari endpoint ini **tidak** memicu logout global. |
| `/auth/logout` | `POST` | `logout()` di `src/services/auth.service.js` | Tidak memakai hook; dipanggil melalui `AuthContext.logout()` | `finally` selalu menghapus token lokal, `queryClient.clear()`, lalu redirect ke `/login`. |
| `/auth/me` | `GET` | `getMe()` di `src/services/auth.service.js` | Tidak memakai `useQuery`; dipanggil saat inisialisasi `AuthProvider` | Memvalidasi token tersimpan. Jika gagal, token dihapus dan sesi dianggap tidak aktif. |

### 2.3 Endpoint Orders

| Endpoint | Method | Service Function | TanStack Query Hook | Query Key | Cache Invalidation |
|---|---|---|---|---|---|
| `/orders` | `GET` | `getOrders(params)` dengan `sanitizeParams` | `useOrdersList(params)` | `["orders", "list", params]` | Tidak ada invalidasi langsung; data diambil ulang saat filter berubah. `keepPreviousData` menjaga tabel tetap tampil saat pagination. |
| `/orders` | `POST` | `createOrder(payload)` | `useCreateOrder()` | — | `invalidateQueries({ queryKey: ["orders", "list"] })` setelah sukses. |
| `/orders/:id` | `GET` | `getOrderById(id)` | `useOrderDetail(id)` | `["orders", "detail", String(id)]` | Diinvalidasi setelah update dan update status; dihapus dari cache setelah delete. |
| `/orders/:id` | `PUT` | `updateOrder(id, payload)` | `useUpdateOrder()` | — | `invalidateQueries` untuk daftar dan detail `String(id)`. |
| `/orders/:id/status` | `PATCH` | `updateOrderStatus(id, payload)` | `useUpdateOrderStatus()` | — | `invalidateQueries` untuk daftar, detail, dan riwayat `String(id)`. |
| `/orders/:id/history` | `GET` | `getOrderHistory(id)` | `useOrderHistory(id)` | `["orders", "history", String(id)]` | Diinvalidasi setelah update status; dihapus dari cache setelah delete. |
| `/orders/:id` | `DELETE` | `deleteOrder(id)` | `useDeleteOrder()` | — | `invalidateQueries` daftar, `removeQueries` detail dan riwayat. Soft delete di backend; data tidak dihapus permanen. |

Catatan implementasi:

1. **Normalisasi ID.** `orderKeys.detail(id)` dan `orderKeys.history(id)` memakai `String(id)` agar ID bertipe number dari respons API tetap cocok dengan ID route yang berupa string. Tanpa normalisasi ini, cache detail dapat tertinggal basi.
2. **Sanitasi parameter.** `sanitizeParams` membuang nilai `undefined`, `null`, dan string kosong sebelum request `GET /orders`, sehingga query string hanya berisi filter aktif.
3. **Bentuk respons.** Daftar pesanan dibaca dari `response.data` dan metadata pagination dari `response.meta` (`page`, `limit`, `total`, `total_pages`). Detail dan riwayat dibaca dari `response.data`.
4. **Konfigurasi QueryClient.** `retry: 1` dan `refetchOnWindowFocus: false` diterapkan global di `src/main.jsx`.

### 2.4 Normalisasi Error

Semua error dinormalisasi oleh `parseApiError` di `src/utils/errorHandler.js` menjadi:

```js
{
  message: string,
  code: string,
  fieldErrors: { [field]: string },
  status: number
}
```

| Sumber error | Perilaku |
|---|---|
| HTTP 400/401/403/404/409/422/500/503 | Pesan dipetakan dari `data.message`, lalu fallback ke pesan status. |
| Validasi Joi (`data.errors[]`) | Diubah menjadi `fieldErrors` berdasarkan `field` dan `message`. |
| Network error | `NETWORK_ERROR` dengan pesan koneksi. |
| Timeout | `TIMEOUT` dengan pesan server terlalu lama merespons. |

`fieldErrors` inilah yang diteruskan ke `OrderForm` melalui prop `serverErrors` untuk dipetakan ke `setError` React Hook Form.

---

## 3. Dokumentasi Alur Autentikasi

### 3.1 Komponen dan Tanggung Jawab

| Berkas | Tanggung jawab |
|---|---|
| `src/contexts/AuthContext.jsx` | Sumber tunggal state sesi: `user`, `token`, `isAuthenticated`, `isInitializing`, `login`, `logout`; verifikasi token awal; penanganan event `401`. |
| `src/hooks/useAuth.js` | Hook konsumen `AuthContext`; melempar error bila dipakai di luar `AuthProvider`. |
| `src/pages/Login/LoginPage.jsx` | Form login, validasi klien, penanganan pesan error, redirect setelah login. |
| `src/routes/ProtectedRoute.jsx` | Menahan render selama `isInitializing`, redirect ke `/login` bila tidak terautentikasi. |
| `src/routes/PublicOnlyRoute.jsx` | Mencegah pengguna terautentikasi membuka `/login`; redirect ke `/dashboard`. |
| `src/services/api.js` | Interceptor token, deteksi `401`, broadcast event, fallback redirect. |
| `src/services/auth.service.js` | Pemanggilan endpoint `/auth/login`, `/auth/logout`, `/auth/me`. |
| `src/components/layout/Sidebar.jsx` | Tombol logout dengan dialog konfirmasi. |

### 3.2 Alur Login

1. Pengguna membuka `/login`. `PublicOnlyRoute` menampilkan `SessionLoader` selama `isInitializing`, lalu mengizinkan form bila belum login.
2. `LoginPage` memakai React Hook Form dengan mode `onBlur` dan aturan:
   - Email wajib diisi dan harus sesuai pola `^[^\s@]+@[^\s@]+\.[^\s@]+$`.
   - Password wajib diisi dan minimal 6 karakter.
3. Saat submit, `email.trim()` dan `password` dikirim ke `AuthContext.login()`.
4. `authService.login()` memanggil `POST /auth/login`.
5. Jika respons tidak memuat `data.token`, frontend melempar error “Respons login tidak memuat token akses.”
6. Jika token ada:
   - `setAuthToken(token)` menyimpan token ke `localStorage`.
   - `queryClient.clear()` membuang cache dari sesi sebelumnya.
   - State `token`, `user`, `isAuthenticated`, dan `isInitializing` diperbarui.
   - `LoginPage` menampilkan toast sukses dan memanggil `resolveRedirect(location)`.
7. Redirect diarahkan ke route asal (`location.state.from`) bila ada dan bukan `/login`; jika tidak, ke `/dashboard`.

### 3.3 Verifikasi Sesi Saat Aplikasi Dimuat

`AuthProvider` membaca token tersimpan sekali saat mount:

| Kondisi token | Perilaku |
|---|---|
| Tidak ada token | `isInitializing = false`; pengguna dianggap tamu. |
| Ada token, `GET /auth/me` sukses | `user` diisi dari `result.data`, `isAuthenticated = true`. |
| Ada token, `GET /auth/me` gagal | Token dihapus, `user` dikosongkan, `isAuthenticated = false`, `isInitializing = false`. |
| `isInitializing` masih `true` | `ProtectedRoute` dan `PublicOnlyRoute` menampilkan `SessionLoader`, sehingga tidak terjadi flicker redirect. |

Data pengguna dinormalisasi oleh `normalizeUser` menjadi `{ id, name, email }` dengan fallback nama “Pengguna Sevenluck”. Topbar dan Sidebar memakai helper `getUserInitials`/`getUserContact` untuk menampilkan identitas.

### 3.4 Guard Route

**`ProtectedRoute`**

```text
isInitializing? → <SessionLoader />
!isAuthenticated? → <Navigate to="/login" state={{ from: location }} replace />
selain itu → <Outlet />
```

Route asal disimpan pada `location.state.from`, sehingga setelah login berhasil pengguna dapat kembali ke halaman yang ingin dibuka. Contoh: membuka `/orders` tanpa sesi akan diarahkan ke `/login`; setelah login, `resolveRedirect` mengembalikan pengguna ke `/orders`.

**`PublicOnlyRoute`**

```text
isInitializing? → <SessionLoader label="Memeriksa sesi masuk..." />
isAuthenticated? → <Navigate to="/dashboard" replace />
selain itu → <Outlet />
```

### 3.5 Penanganan `401` dan `UNAUTHORIZED_EVENT`

Response interceptor di `src/services/api.js` menangani setiap respons `401`:

1. Jika URL mengandung `/auth/login`, request ditolak tanpa logout. Ini mencegah password salah dianggap sebagai sesi berakhir.
2. `clearAuthToken()` menghapus token dari `localStorage`.
3. Event cancelable `sevenluck:unauthorized` di-dispatch satu kali (`isHandlingUnauthorized` mencegah duplikasi).
4. `AuthProvider` menangani event:
   - `event.preventDefault()` menandai event sudah ditangani aplikasi.
   - `clearAuthToken()` dan `queryClient.clear()`.
   - State sesi dikosongkan.
   - Toast info “Sesi Anda telah berakhir. Silakan masuk kembali.”
   - Navigasi SPA ke `/login` dengan `state.from`.
5. Jika tidak ada listener aplikasi, `api.js` memakai fallback `window.location.assign('/login')` selama path saat ini bukan `/login`.

### 3.6 Logout

1. Pengguna menekan **Logout** di Sidebar dan mengonfirmasi melalui `ConfirmModal`.
2. `AuthContext.logout()` memanggil `POST /auth/logout`.
3. Jika request gagal, sesi lokal tetap dibersihkan karena JWT bersifat stateless.
4. Blok `finally` menghapus token, membersihkan `queryClient`, mengosongkan state, menampilkan toast sukses, dan redirect ke `/login` dengan `replace`.

### 3.7 Catatan Keamanan dan Batasan

- Aplikasi adalah sistem internal; tidak ada registrasi publik maupun tautan “lupa password”.
- Token disimpan di `localStorage` agar sesi bertahan setelah reload. Konsekuensinya, perlindungan terhadap XSS tetap menjadi tanggung jawab seluruh aplikasi.
- Otorisasi detail (role/permission) belum diterapkan di frontend; backend tetap menjadi sumber kebenaran.
- Pesan error login sengaja diseragamkan menjadi “Email atau password tidak valid” untuk `401` agar tidak membocorkan informasi kredensial.

---

## 4. Dokumentasi Arsitektur Form Pesanan

### 4.1 Komposisi Halaman

| Berkas | Peran |
|---|---|
| `src/components/forms/OrderForm.jsx` | Komponen form utama yang dipakai mode create dan edit. |
| `src/pages/Orders/CreateOrderPage.jsx` | Memanggil `useCreateOrder`, menangani `serverErrors`, redirect ke detail setelah sukses, dan menampilkan slot AI Fase 4. |
| `src/pages/Orders/EditOrderPage.jsx` | Memuat detail via `useOrderDetail`, mengisi `defaultValues`, memanggil `useUpdateOrder`, lalu kembali ke detail. |
| `src/constants/orderOptions.js` | Opsi enum dan preset yang wajib sinkron dengan validator Joi backend. |
| `src/utils/formatters.js` | `formatRupiah`, `formatDate`, `formatDateInput`. |

Form dibagi menjadi empat area:

1. **Informasi Pelanggan & Kanal** — nama, kontak, segmen, kanal pemesanan.
2. **Jadwal & Penyerahan** — tanggal pesanan, deadline, metode penyerahan, catatan umum.
3. **Daftar Item Produk** — item dinamis dengan `useFieldArray`.
4. **Ringkasan Pesanan** — sidebar sticky berisi jumlah item, total qty, rincian subtotal, total estimasi, dan tombol simpan/batal.

### 4.2 Konfigurasi React Hook Form

```js
useForm({
  mode: "onTouched",
  reValidateMode: "onChange",
  defaultValues: normalizeDefaultValues(defaultValues),
})
```

| Elemen | Implementasi |
|---|---|
| `useFieldArray` | `name: "items"`; `append(createEmptyItem())`, `remove(index)`; tombol hapus dinonaktifkan jika hanya tersisa satu item. |
| `useWatch` | Memantau `items` untuk ringkasan, serta `quantity`, `unit_price`, `product_type`, dan `size_breakdown` per item. |
| `Controller` | Dipakai oleh `SelectField` untuk komponen Select Radix. |
| `defaultValues` | Dinormalisasi agar nilai `null`, tanggal ISO, dan `size_breakdown` dari API aman ditampilkan di input. |
| State submit | `busy = isSubmitting || isFormSubmitting`; seluruh input dan tombol dinonaktifkan selama request berjalan. |

### 4.3 Normalisasi Nilai Awal

| Helper | Perilaku |
|---|---|
| `createEmptyItem()` | Item default: `material_source: "Bahan Sevenluck"`, `quantity: 1`, `unit_price: ""`, `size_breakdown: {}`. |
| `normalizeItems()` | Memastikan minimal satu item; mengubah nilai `undefined`/`null` menjadi string kosong atau default. |
| `normalizeSizeBreakdown()` | Menerima object/JSONB, membuang nilai bukan object/array, dan mempertahankan key ukuran. |
| `toDateInput()` | Mengubah `YYYY-MM-DD` atau ISO menjadi format input `type="date"` tanpa pergeseran zona waktu. |
| `normalizeDefaultValues()` | Tanggal pesanan kosong diisi tanggal hari ini; deadline dibiarkan kosong bila tidak ada. |

### 4.4 Validasi Form

| Field | Aturan klien | Catatan |
|---|---|---|
| `customer_name` | Wajib, 2–120 karakter setelah trim | Error ditampilkan di bawah field. |
| `customer_contact` | Wajib, pola `^[0-9+\-\s]{8,20}$` | Menerima angka, `+`, `-`, dan spasi. |
| `customer_segment` | Opsional | Boleh “Tidak ditentukan” dan dikirim sebagai `null`. |
| `order_channel` | Wajib | Pilihan dari `ORDER_CHANNELS`. |
| `order_date` | Wajib | Default hari ini. |
| `deadline_date` | Wajib dan tidak boleh lebih awal dari `order_date` | Memakai `deps: ["order_date"]`. |
| `delivery_method` | Wajib | Pilihan dari `DELIVERY_METHODS`. |
| `notes` | Opsional, maksimal 2000 karakter | Dikirim `null` bila kosong. |
| `items.*.product_type` | Wajib, 2–80 karakter setelah trim | Preset `PRODUCT_TYPES` hanya saran (`datalist`); teks bebas tetap diizinkan. |
| `items.*.material_source` | Wajib | `Bahan Sevenluck` atau `Bawa Bahan Sendiri`. |
| `items.*.quantity` | Wajib, bilangan bulat, minimal 1 | `valueAsNumber: true`. |
| `items.*.unit_price` | Wajib, tidak boleh negatif | `valueAsNumber: true`. |
| `items.*.color` | Opsional, maksimal 50 karakter | Dikirim `null` bila kosong. |
| `items.*.size_breakdown` | Opsional; bila diisi, total harus sama dengan quantity | Validasi manual saat submit. |
| `items.*.item_notes` | Opsional, maksimal 2000 karakter | Dikirim `null` bila kosong. |

### 4.5 Arsitektur `size_breakdown`

`size_breakdown` adalah object dinamis `{ [ukuran]: jumlah }`, bukan array. Implementasi frontend:

1. **Preset ukuran** — `SIZE_OPTIONS = ["S", "M", "L", "XL", "XXL"]`.
2. **Ukuran kustom** — pengguna dapat menambah label baru (mis. `3XL`) melalui input “Ukuran lain”. Label dinormalisasi ke huruf kapital dan dicek agar tidak duplikat.
3. **Penyimpanan state** — nilai disimpan melalui `register("items.{index}.size_breakdown.{size}")`; ukuran kustom yang dihapus memakai `unregister` dan `setValue`.
4. **Pembersihan payload** — `toSizeBreakdown()`:
   - Membuang key kosong.
   - Mengubah nilai menjadi angka.
   - Membuang nilai yang bukan angka atau negatif.
   - Mengembalikan `null` bila tidak ada ukuran valid.
5. **Validasi total** — saat submit, `toSizeBreakdown()` dihitung ulang. Jika total ukuran tidak sama dengan `quantity`, form memasang error pada `items.{index}.size_breakdown` dan menghentikan submit.
6. **Pembersihan error** — `OrderItemCard` memakai `useRef` untuk melacak mismatch dan memanggil `clearErrors` setelah pengguna memperbaiki rincian ukuran, sehingga error lama tidak menahan submit berikutnya.

Contoh payload:

```json
{
  "product_type": "Kaos Sablon",
  "material_source": "Bahan Sevenluck",
  "quantity": 12,
  "unit_price": 75000,
  "color": "Hitam",
  "size_breakdown": { "S": 3, "M": 5, "L": 4 },
  "item_notes": "Sablon dada kiri"
}
```

### 4.6 Kalkulasi Subtotal Real-Time dan Verifikasi Server

- Setiap item menghitung `lineSubtotal = Number(quantity) * Number(unit_price)` dan menampilkannya di kartu item serta sidebar.
- `summary` dihitung dengan `useMemo` dari `useWatch({ name: "items" })`, menghasilkan:
  - jumlah jenis item (`count`),
  - total quantity,
  - total estimasi (`totalAmount`).
- Sidebar menampilkan total estimasi dengan `aria-live="polite"` agar perubahan terbaca oleh pembaca layar.
- Label pada sidebar menyatakan bahwa perhitungan bersifat sementara di browser dan **total akhir tetap diverifikasi/dihitung ulang oleh server**.
- Frontend tidak mengirim `total_amount`; payload hanya berisi item dan atributnya. Nilai total pada halaman detail dibaca dari `order.total_amount` yang berasal dari backend.

### 4.7 Penyusunan Payload

`buildPayload(values)` melakukan:

| Transformasi | Contoh |
|---|---|
| Trim teks wajib | `"  Budi  "` → `"Budi"`. |
| String opsional kosong → `null` | `notes`, `color`, `item_notes`. |
| Casting angka | `quantity` dan `unit_price` menjadi `Number`. |
| Normalisasi `size_breakdown` | Object angka atau `null`. |
| Mempertahankan `order_channel`, tanggal, dan metode penyerahan | Dikirim sesuai nilai form. |

Payload yang sama dipakai untuk create (`POST /orders`) dan edit (`PUT /orders/:id`).

### 4.8 Mapping Error Validasi Server ke `setError`

Alur penanganan error server:

```text
POST/PUT gagal
  → parseApiError(error).fieldErrors
  → CreateOrderPage/EditOrderPage menyimpan ke state serverErrors
  → OrderForm useEffect membaca serverErrors
  → resolveServerField(field)
  → setError(target, { type: "server", message })
```

Aturan `resolveServerField`:

| Field dari server | Target React Hook Form |
|---|---|
| `customer_name`, `customer_contact`, `customer_segment`, `order_channel`, `order_date`, `deadline_date`, `delivery_method`, `notes` | Field root yang sama. |
| `items.N.*` | Field item yang sama. |
| `size_breakdown` | `items.0.size_breakdown` (fallback untuk error global ukuran). |
| `items` | Tidak dipetakan ke field; pesan masuk ke daftar error form-level. |
| Field tidak dikenal | Dikumpulkan sebagai `formLevelErrors` dan ditampilkan pada alert “Pesanan belum dapat disimpan.” |

Error tingkat form ditampilkan dalam alert `role="alert"` di atas kartu form. Error field ditampilkan melalui komponen `FieldError` dan diberi `aria-describedby`/`aria-invalid` agar aksesibel.

### 4.9 Perilaku Mode Create dan Edit

| Aspek | Create | Edit |
|---|---|---|
| Sumber data awal | `normalizeDefaultValues(undefined)` | `defaultValues={order}` dari `GET /orders/:id`. |
| Mutasi | `useCreateOrder()` → `POST /orders`. | `useUpdateOrder()` → `PUT /orders/:id`. |
| Setelah sukses | Redirect ke `/orders/:id` bila respons memuat `id`; fallback `/orders`. | Redirect ke `/orders/:id`. |
| Invalidasi cache | Daftar pesanan. | Daftar dan detail pesanan. |
| Tombol simpan | “Simpan Pesanan”. | “Simpan Perubahan”. |

---

## 5. Dokumentasi Order Management

### 5.1 Daftar Pesanan (`OrdersPage`)

**Sumber data:** `useOrdersList(queryParams)` dengan parameter `page`, `limit: 10`, `sort`, dan filter aktif.

**Pencarian**

- Input pencarian memakai debounce 400 ms melalui `useDebounce`.
- Nilai yang sudah di-debounce ditulis ke URL (`search`) dan mereset `page` ke 1.
- Guard `debouncedSearch === searchInput` mencegah nilai lama ditulis kembali saat pengguna menghapus pencarian sebelum timer selesai.
- Tombol clear menghapus parameter `search` tanpa menunggu debounce.

**Filter dan sorting**

| Parameter URL | Kontrol UI | Nilai |
|---|---|---|
| `search` | Input pencarian | Kode pesanan, nama, atau kontak pelanggan. |
| `work_status` | Select status pengerjaan | `Baru`, `Diproses`, `Selesai`. |
| `payment_status` | Select status pembayaran | `Belum Bayar`, `DP`, `Lunas`. |
| `order_channel` | Select kanal | `WhatsApp Business`, `Media Sosial`, `Marketplace`, `Offline Store`. |
| `start_date`, `end_date` | Dua input tanggal | Rentang tanggal pesanan; saling membatasi `min`/`max`. |
| `sort` | Select urutan | `order_date_desc`, `deadline_asc`, `total_amount_desc`. |
| `page` | Pagination | Halaman aktif; dihapus dari URL bila halaman 1. |

Seluruh state filter disimpan di URL melalui `useSearchParams`, sehingga reload, back/forward, dan pembagian tautan mempertahankan tampilan. Setiap perubahan filter mereset halaman ke 1. Tombol **Reset Filter** mengosongkan seluruh parameter.

**Pagination dan metadata**

- `Pagination` menampilkan rentang item, total data, tombol sebelumnya/berikutnya, dan maksimal lima nomor halaman dengan elipsis.
- Metadata dibaca dari `response.meta`; jika tidak lengkap, frontend menghitung fallback dari `total` dan `limit`.
- Bila halaman URL melebihi total halaman (mis. setelah menghapus data terakhir), halaman otomatis dipindahkan ke halaman valid terakhir.

**Kondisi UI**

| Kondisi | Tampilan |
|---|---|
| `isLoading` | `LoadingSkeleton preset="table"`. |
| `isError` | `ErrorState` dengan pesan `parseApiError` dan tombol retry. |
| Data kosong tanpa filter | `EmptyState` “Belum ada pesanan tercatat” + CTA membuat pesanan. |
| Data kosong dengan filter/pencarian | `EmptyState` “Pesanan tidak ditemukan” + tombol reset. |
| Sedang refetch | Konten diredupkan (`opacity-70`) dan diberi `aria-busy`. |

**Soft delete**

- Aksi hapus membuka `ConfirmModal` dengan judul “Nonaktifkan pesanan?”.
- Konfirmasi memanggil `DELETE /orders/:id` melalui `useDeleteOrder`.
- Cache daftar diinvalidasi; cache detail dan riwayat dihapus.
- Jika data yang dihapus adalah satu-satunya item di halaman terakhir, halaman dimundurkan satu.
- Pesan modal menjelaskan bahwa pesanan dinonaktifkan sementara dan riwayat pembayaran tetap tersimpan.

### 5.2 Responsivitas: Desktop Table vs Mobile Cards

| Breakpoint | Komponen | Tampilan |
|---|---|---|
| `≥ md` (768 px) | `OrdersTable` | Tabel desktop dengan kolom Pesanan, Pelanggan, Produk, Deadline, Total & Pembayaran, dan menu aksi. |
| `< md` (di bawah 768 px) | `OrdersMobileList` | Kartu bertumpuk berisi kode, tanggal, status, pelanggan, produk, total, deadline, dan tiga tombol aksi (Lihat/Edit/Hapus). |

Tabel desktop memakai `hidden md:block`, sedangkan daftar kartu memakai `md:hidden`, sehingga hanya satu representasi yang tampil pada satu waktu. Kolom teks panjang memakai `truncate` dan `title` agar tetap dapat dibaca tanpa merusak layout.

### 5.3 Detail Pesanan (`OrderDetailPage`)

Halaman detail memakai layout dua kolom pada `lg`:

- **Kolom utama (8/12):** informasi pelanggan & pesanan, rincian item, dan timeline riwayat status.
- **Sidebar (4/12):** kartu status pengerjaan dan ringkasan pembayaran.

**Informasi pelanggan & pesanan**

- Kode pesanan, status pengerjaan, status pembayaran, dan peringatan deadline.
- Nama, kontak (dengan tombol salin dan tautan WhatsApp), segmen, kanal, tanggal pesanan, deadline, metode penyerahan, dan catatan umum.
- `getWhatsAppNumber` menormalisasi nomor Indonesia (`0…` atau `8…`) menjadi format `62…` dan hanya menampilkan tautan bila panjang nomor masuk akal.

**Rincian item**

- Desktop memakai tabel; mobile memakai kartu.
- Menampilkan produk, sumber bahan, warna, quantity, harga satuan, subtotal, rincian ukuran sebagai pill, dan catatan item.
- `getSizeBreakdownEntries` menerima object, string JSON, atau `null`; hanya entri dengan quantity > 0 yang ditampilkan.
- Subtotal item memakai `item.subtotal` dari server bila tersedia; jika tidak, dihitung dari `quantity × unit_price`.
- Total keseluruhan memakai `order.total_amount` dari backend.

**Kondisi khusus**

| Kondisi | Tampilan |
|---|---|
| Loading | `LoadingSkeleton preset="detail"`. |
| `404` | `OrderNotFound` dengan penjelasan pesanan tidak tersedia/dinonaktifkan. |
| Error lain | `ErrorState` dengan retry. |
| Data tidak ada | `ErrorState` “Pesanan tidak ditemukan”. |

**Ringkasan pembayaran**

- Seluruh angka berasal dari `payment_summary` backend melalui `getPaymentSnapshot`.
- Menampilkan total tagihan, pembayaran terkonfirmasi, sisa tagihan, persentase progres, dan target DP 50%.
- `isDpMet = totalPaid >= totalAmount * 0.5`.
- Bila DP belum terpenuhi, ditampilkan kekurangan nominal dan target DP.
- Ringkasan bersifat read-only; perubahan pembayaran dilakukan di halaman Payments.

**Aksi**

- Edit pesanan → `/orders/:id/edit`.
- Lihat invoice → `/invoices/:id`.
- Nonaktifkan → `ConfirmModal` dan `DELETE /orders/:id`, lalu redirect ke `/orders`.

### 5.4 Transisi Status Berurutan

Alur status yang valid:

```text
Baru → Diproses → Selesai
```

`NEXT_ORDER_STATUS` di `src/utils/orderDetail.js`:

| Status saat ini | Status berikutnya | Aksi UI |
|---|---|---|
| `Baru` | `Diproses` | Tombol “Mulai Proses Pesanan (Diproses)”. |
| `Diproses` | `Selesai` | Tombol “Tandai Selesai”. |
| `Selesai` | `null` | Tidak ada tombol; tampil konfirmasi “Pengerjaan telah selesai”. |
| Status tidak dikenal | `null` | Pesan agar memuat ulang halaman. |

`OrderStatusCard` menampilkan stepper tiga langkah dengan status selesai/aktif. Saat tombol ditekan:

1. Dialog konfirmasi terbuka dan menampilkan transisi `status lama → status baru`.
2. Pengguna dapat mengisi catatan opsional maksimal 500 karakter.
3. Submit memanggil `useUpdateOrderStatus()` → `PATCH /orders/:id/status` dengan payload `{ work_status, notes? }`.
4. Setelah sukses, dialog ditutup dan cache daftar, detail, serta riwayat diinvalidasi.

### 5.5 Peringatan DP 50% dan Penanganan Error 422

**Peringatan sebelum transisi**

`needsDpWarning` bernilai benar bila:

- status saat ini `Baru`,
- total tagihan > 0,
- DP 50% belum terpenuhi,
- dan ada status berikutnya.

Kartu status menampilkan peringatan nominal kekurangan DP dan target DP. Peringatan bersifat informatif; tombol transisi tetap tersedia karena validasi final tetap dilakukan backend.

**Error 422 saat perubahan status**

`parseApiError` mempertahankan `data.code` dari backend. `getStatusErrorCopy` memetakan:

| Kode error | Judul UI | Panduan |
|---|---|---|
| `DP_REQUIREMENT_NOT_MET` | “DP Minimal 50% Belum Terpenuhi” | Catat/konfirmasi DP di halaman Payments, lalu ulangi. Disertai tautan langsung ke `/payments`. |
| `INVALID_STATUS_TRANSITION` | “Transisi Status Tidak Valid” | Muat ulang halaman agar status terbaru tampil, lalu gunakan tombol yang tersedia. |
| Kode lain | “Perubahan Status Gagal” | Periksa data dan coba lagi. |

Pesan dari server tetap ditampilkan bersama panduan tersebut. Dialog tidak ditutup saat error agar pengguna dapat membaca penyebab dan memperbaiki tindakan.

### 5.6 Timeline Riwayat Status

`OrderStatusTimeline` memakai `useOrderHistory(id)` → `GET /orders/:id/history`.

| Kondisi | Tampilan |
|---|---|
| Loading | Skeleton tiga baris. |
| Error | Alert dengan tombol “Coba Lagi”. |
| Kosong | Empty state “Belum ada riwayat perubahan status”. |
| Ada data | Timeline vertikal. |

Setiap entri menampilkan:

- status lama (atau badge “Awal” bila belum ada status lama),
- panah dan status baru,
- label “Terbaru” untuk entri terakhir,
- nama pengguna (`user_name`) atau “Pengguna tidak diketahui”,
- waktu perubahan dalam WIB melalui `formatDateTimeWIB`,
- catatan perubahan bila ada.

Data diurutkan sesuai respons backend; frontend menandai entri terakhir sebagai yang terbaru.

### 5.7 Soft Delete dan Konsistensi Cache

Soft delete dipakai pada daftar dan detail:

| Lokasi | Alur |
|---|---|
| `OrdersPage` | Menu aksi tabel / tombol Hapus kartu → `ConfirmModal` → `useDeleteOrder`. |
| `OrderDetailPage` | Tombol “Nonaktifkan” → `ConfirmModal` → `useDeleteOrder` → redirect `/orders`. |

Konsistensi cache setelah delete:

```js
queryClient.invalidateQueries({ queryKey: orderKeys.lists() })
queryClient.removeQueries({ queryKey: orderKeys.detail(id) })
queryClient.removeQueries({ queryKey: orderKeys.history(id) })
```

Dengan demikian daftar diambil ulang, sedangkan detail/riwayat pesanan yang sudah nonaktif tidak tersisa di cache.

### 5.8 Helper Defensif

| Helper | Fungsi |
|---|---|
| `getOrderId` | Mendukung `id` atau `order_id`. |
| `getOrderCode` | Fallback “Tanpa kode” bila `order_code` tidak ada. |
| `getProductSummary` | Mendukung `product_summary`, `items` string, atau array item. |
| `getTotalQuantity` | Memakai `total_quantity`, lalu fallback menjumlahkan quantity item. |
| `getDeadlineWarning` | Mengembalikan “Terlambat”, “Mendekati Deadline”, atau `null`; status `Selesai` tidak diberi peringatan. |
| `getItemSubtotal` | Memakai `subtotal` server atau menghitung `quantity × unit_price`. |
| `getSizeBreakdownEntries` | Mengubah JSONB/string menjadi daftar ukuran yang aman dirender. |
| `getWhatsAppNumber` | Menormalisasi kontak menjadi nomor `wa.me`. |

---

## 6. Matriks Pengujian QA

### 6.1 Legenda Status

| Status | Arti |
|---|---|
| **Implemented** | Kode/UI sudah tersedia dan sesuai desain implementasi. |
| **Pass (Frontend)** | Skenario sudah diverifikasi di sisi frontend (validasi form, guard route, smoke test browser/mock API). |
| **Pending E2E - Menunggu Backend** | Implementasi frontend selesai, tetapi verifikasi end-to-end terhadap backend live belum dapat dijalankan karena endpoint backend belum selesai. |

> ID skenario mengikuti daftar QA PRD. Rumusan ekspektasi dan bukti di bawah ini disesuaikan dengan perilaku kode frontend aktual, bukan asumsi kontrak backend di luar implementasi.

### 6.2 FR-00 Authentication

| ID | Skenario | Ekspektasi | Status Kode/UI | Status Uji E2E | Catatan |
|---|---|---|---|---|---|
| **TC-AUTH-01** | Submit form login dengan email/password kosong atau format email salah | Pesan validasi muncul di field; request tidak dikirim | Implemented | **Pass (Frontend)** | Diverifikasi melalui aturan React Hook Form di `LoginPage`. |
| **TC-AUTH-02** | Login dengan kredensial valid | Token tersimpan di `localStorage`, `user` terisi, redirect ke route asal atau `/dashboard` | Implemented | **Pending E2E - Menunggu Backend** | Bergantung pada respons `POST /auth/login` dan data user backend. |
| **TC-AUTH-03** | Membuka `/orders` tanpa sesi | Redirect ke `/login`; setelah login kembali ke `/orders` | Implemented | **Pass (Frontend)** | Diverifikasi melalui `ProtectedRoute`, `location.state.from`, dan `resolveRedirect`. |
| **TC-AUTH-04** | Reload aplikasi dengan token tersimpan | Sesi diverifikasi via `GET /auth/me`; token tidak valid dibersihkan | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan endpoint `/auth/me` aktif dan token uji. |
| **TC-AUTH-05** | Menerima `401` di tengah sesi atau menekan Logout | Token dan cache dibersihkan, toast muncul, redirect ke `/login` | Implemented | **Pending E2E - Menunggu Backend** | Perilaku `UNAUTHORIZED_EVENT` dan `POST /auth/logout` perlu diuji terhadap backend. |

### 6.3 FR-01 dan FR-02 Order Management

| ID | Skenario | Ekspektasi | Status Kode/UI | Status Uji E2E | Catatan |
|---|---|---|---|---|---|
| **TC-ORD-01** | Membuat pesanan dengan seluruh field wajib dan satu item valid | Pesanan tersimpan, redirect ke detail, daftar terinvalidasi | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan `POST /orders` dan aturan Joi backend. |
| **TC-ORD-02** | Menambah dan menghapus item pada form multi-item | Item baru muncul; item dapat dihapus; minimal satu item selalu tersisa | Implemented | **Pending E2E - Menunggu Backend** | Implementasi `useFieldArray` tersedia; uji interaksi end-to-end belum dijalankan. |
| **TC-ORD-03** | Mengisi `size_breakdown` dengan total tidak sama dengan quantity | Submit ditahan; pesan “Jumlah ukuran (X) harus sama dengan quantity (Y)” muncul | Implemented | **Pending E2E - Menunggu Backend** | Validasi manual tersedia pada `submitForm`; belum ada smoke test khusus form. |
| **TC-ORD-04** | Mengubah quantity/harga satuan | Subtotal item dan total estimasi berubah real-time | Implemented | **Pending E2E - Menunggu Backend** | Dihitung dari `useWatch` dan `useMemo`; total final tetap dari server. |
| **TC-ORD-05** | Backend mengembalikan error validasi Joi saat create | Pesan dipetakan ke field terkait; error tak dikenal tampil sebagai alert form | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan respons `400` dengan `errors[].field`. |
| **TC-ORD-06** | Mengedit pesanan yang sudah ada | Form terisi data awal; update sukses; detail dan daftar diperbarui | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan `PUT /orders/:id` dan data pesanan uji. |
| **TC-ORD-07** | Membuka daftar pesanan dengan data lebih dari satu halaman | Tabel/kartu tampil, metadata pagination benar, navigasi halaman bekerja | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan `GET /orders` dengan `meta.total_pages`. |
| **TC-ORD-08** | Mencari, memfilter, dan mengurutkan pesanan | Hasil berubah sesuai parameter; state tersimpan di URL; halaman reset ke 1 | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan dukungan `search`, `work_status`, `payment_status`, `order_channel`, `start_date`, `end_date`, dan `sort`. |
| **TC-ORD-09** | Membuka detail pesanan, termasuk ID tidak ditemukan | Layout dua kolom tampil; `404` menampilkan “Pesanan tidak ditemukan” | Implemented | **Pass (Frontend)** | Smoke test Fase 1.5 dengan mock API pada 375–1440 px; tanpa overflow. |
| **TC-ORD-10** | Mengubah status `Baru → Diproses → Selesai` | Dialog konfirmasi muncul; status berubah; riwayat bertambah | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan `PATCH /orders/:id/status` dan endpoint history. |
| **TC-ORD-11** | Transisi status tanpa DP 50% atau transisi tidak valid | Peringatan DP tampil; error `422` dipetakan ke pesan khusus | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan backend mengembalikan `DP_REQUIREMENT_NOT_MET` / `INVALID_STATUS_TRANSITION`. |
| **TC-ORD-12** | Menonaktifkan pesanan dari daftar/detail | Modal konfirmasi muncul; pesanan hilang dari daftar; cache detail/riwayat dibersihkan | Implemented | **Pending E2E - Menunggu Backend** | Memerlukan `DELETE /orders/:id` dengan semantik soft delete. |

### 6.4 Bukti Verifikasi Frontend yang Sudah Dilakukan

| Pemeriksaan | Hasil |
|---|---|
| `npm run build` | Lihat Bagian 7.1 untuk hasil build terakhir. |
| Smoke test Fase 1.5 (mock API, Chrome headless) | 71/71 pemeriksaan lulus pada viewport 375, 768, 1024, 1280, dan 1440 px; tidak ada overflow horizontal atau label tombol terpotong. |
| Validasi form login | Lulus di frontend (field kosong, format email, password minimal 6 karakter). |
| Guard route | Lulus di frontend (`/orders` tanpa sesi → `/login`, lalu kembali ke `/orders` setelah login). |

### 6.5 Prasyarat Menjalankan E2E Live

1. Backend berjalan pada `http://localhost:5055` dengan seluruh endpoint auth dan orders aktif.
2. Database berisi akun staf internal dan data pesanan uji.
3. `VITE_API_BASE_URL=http://localhost:5055/api/v1` pada `.env` frontend.
4. `FRONTEND_URL` backend memuat `http://localhost:5173` agar CORS lolos.
5. Skenario `TC-AUTH-*` dijalankan sebelum `TC-ORD-*` karena seluruh endpoint orders membutuhkan token.

---

## 7. Verifikasi Build, Kualitas Kode, dan Status Git

### 7.1 Hasil Build Produksi

```text
Perintah : npm run build
Hasil    : SUCCESS
Modul    : 1914 modules transformed
Catatan  : Hanya peringatan ukuran chunk > 500 kB; tidak ada error build.
```

Build terakhir menghasilkan bundel di `dist/`. Peringatan chunk besar berasal dari dependensi aplikasi (React, router, TanStack Query, Recharts) dan tidak menghalangi build.

### 7.2 Pemeriksaan Status Git

Pemeriksaan dilakukan dari folder `sevenluck-frontend`:

- Perubahan hanya berada di `sevenluck-frontend/`.
- Tidak ada file di `sevenluck-backend/` yang berubah.
- `.env` tidak ter-track; hanya `.env.example` yang tercatat di Git.

Daftar berkas yang berubah/baru pada implementasi Fase 1 mencakup halaman Orders, komponen form/orders/tables, context/hooks, service auth/orders, constants, dan utilitas pendukung.

### 7.3 Batasan Verifikasi

- Tidak ada automated unit/integration test yang dijalankan pada fase ini.
- Uji E2E live belum dijalankan karena endpoint backend belum selesai.
- Pemeriksaan kualitas kode mengandalkan build Vite dan inspeksi manual; proyek belum memiliki konfigurasi ESLint/Prettier di `package.json`.

---

## 8. Referensi Berkas

### 8.1 Autentikasi

- `src/contexts/AuthContext.jsx`
- `src/hooks/useAuth.js`
- `src/pages/Login/LoginPage.jsx`
- `src/routes/ProtectedRoute.jsx`
- `src/routes/PublicOnlyRoute.jsx`
- `src/services/api.js`
- `src/services/auth.service.js`
- `src/components/shared/SessionLoader.jsx`

### 8.2 Orders

- `src/services/orders.service.js`
- `src/hooks/useOrders.js`
- `src/hooks/useDebounce.js`
- `src/pages/Orders/OrdersPage.jsx`
- `src/pages/Orders/CreateOrderPage.jsx`
- `src/pages/Orders/EditOrderPage.jsx`
- `src/pages/Orders/OrderDetailPage.jsx`
- `src/components/forms/OrderForm.jsx`
- `src/components/orders/OrderStatusCard.jsx`
- `src/components/orders/OrderStatusTimeline.jsx`
- `src/components/tables/OrdersTable.jsx`
- `src/components/tables/OrdersMobileList.jsx`
- `src/components/shared/Pagination.jsx`
- `src/constants/orderOptions.js`
- `src/utils/orderList.js`
- `src/utils/orderDetail.js`
- `src/utils/errorHandler.js`
- `src/utils/formatters.js`

### 8.3 Dokumentasi Terkait

- [`docs/PHASE_0_DOCUMENTATION.md`](PHASE_0_DOCUMENTATION.md) — fondasi, design system, app shell, routing, dan API client.
- [`README.md`](../README.md) — cara menjalankan aplikasi dan progres fase.

---

**Catatan handoff:** seluruh kontrak endpoint pada dokumen ini mengikuti kode frontend aktual. Jika tim backend mengubah path, nama field, kode error, atau bentuk metadata pagination, service/hook terkait harus diperbarui bersamaan dengan dokumen ini sebelum uji E2E dijalankan.
