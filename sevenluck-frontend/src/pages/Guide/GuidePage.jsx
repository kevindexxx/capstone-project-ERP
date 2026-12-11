import { useCallback, useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  BookOpen,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  FileText,
  LifeBuoy,
  ListChecks,
  LogIn,
  MessageCircle,
  Search,
  SearchX,
  ShieldCheck,
  Wallet,
  Workflow,
  X,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { BUSINESS_INFO } from "@/constants/paymentOptions";
import { cn } from "@/utils/cn";
import { getWhatsAppNumber } from "@/utils/orderDetail";

const CHAPTERS = [
  {
    id: "login",
    number: "01",
    title: "Login & Keamanan Sesi Internal",
    icon: LogIn,
    iconClassName: "bg-neutral-100 text-neutral-700 ring-neutral-200",
    summary:
      "Masuk ke Sevenluck ERP memakai akun internal yang diberikan admin. Setiap staf memakai akunnya sendiri agar jejak perubahan data tetap jelas.",
    steps: [
      {
        title: "Buka halaman login",
        description:
          "Gunakan alamat Sevenluck ERP dari admin, lalu masukkan email kerja yang sudah terdaftar.",
      },
      {
        title: "Isi password dengan benar",
        description:
          "Ketik password pada kolom yang tersedia. Gunakan ikon mata untuk memeriksa sebelum menekan tombol Masuk.",
      },
      {
        title: "Masuk ke Dashboard",
        description:
          "Setelah berhasil, sistem mengarahkan Anda ke Dashboard atau halaman yang tadi ingin dibuka.",
      },
      {
        title: "Akhiri sesi dengan Logout",
        description:
          "Klik Logout di bagian bawah sidebar, terutama jika memakai komputer bersama. Anda akan diminta login ulang saat sesi tidak lagi berlaku.",
      },
    ],
    rules: [
      "Jangan membagikan email dan password ke rekan kerja. Setiap staf wajib memakai akun masing-masing.",
      "Jika muncul pesan email atau password tidak valid, periksa ejaan dan huruf besar-kecil. Jika masih gagal, hubungi admin internal.",
      "Jangan menutup browser saat proses simpan data sedang berjalan. Tunggu notifikasi berhasil muncul.",
    ],
    link: { to: "/dashboard", label: "Buka Dashboard" },
    keywords:
      "login masuk password email akun sesi keamanan logout token akses admin gagal",
  },
  {
    id: "orders",
    number: "02",
    title: "Pencatatan & Edit Pesanan Multi-Item",
    icon: ClipboardList,
    iconClassName: "bg-sky-50 text-sky-600 ring-sky-100",
    summary:
      "Catat pesanan lengkap dalam satu transaksi, termasuk banyak item, rincian ukuran, deadline, dan data pelanggan.",
    steps: [
      {
        title: "Buka halaman Orders",
        description:
          "Dari sidebar pilih Orders, lalu klik tombol Pesanan Baru. Anda juga bisa memakai tombol + Pesanan Baru di Dashboard.",
      },
      {
        title: "Lengkapi data pelanggan",
        description:
          "Isi nama, nomor kontak, segmen pelanggan, kanal pemesanan, tanggal pesanan, deadline, dan metode penyerahan.",
      },
      {
        title: "Tambahkan item produk",
        description:
          "Isi jenis produk, sumber bahan, jumlah, harga satuan, warna, dan catatan desain. Klik Tambah Item untuk menambah item berikutnya dalam pesanan yang sama.",
      },
      {
        title: "Cocokkan rincian ukuran",
        description:
          "Buka Rincian Ukuran dan pastikan total ukuran sama dengan jumlah item. Gunakan Tambah ukuran bila ada ukuran tambahan.",
      },
      {
        title: "Simpan dan periksa ringkasan",
        description:
          "Periksa Ringkasan Pesanan, lalu klik Simpan Pesanan. Untuk mengubah data, buka detail pesanan, klik Edit, lalu Simpan Perubahan.",
      },
    ],
    rules: [
      "Deadline tidak boleh lebih awal dari tanggal pesanan.",
      "Satu pesanan boleh berisi banyak item. Pastikan harga satuan dan jumlah setiap item sesuai kesepakatan pelanggan.",
      "Jangan membuat pesanan baru untuk transaksi yang sudah tercatat. Gunakan Edit agar kode pesanan dan riwayatnya tetap sama.",
    ],
    link: { to: "/orders", label: "Buka Halaman Orders" },
    keywords:
      "pesanan order multi item tambah item ukuran quantity jumlah pelanggan deadline edit simpan baru",
  },
  {
    id: "status",
    number: "03",
    title: "Pembaruan Status Pengerjaan & Aturan DP Minimal 50%",
    icon: Workflow,
    iconClassName: "bg-amber-50 text-amber-600 ring-amber-100",
    summary:
      "Status pesanan berjalan berurutan dari Baru, Diproses, lalu Selesai. Perubahan status mengikuti aturan pembayaran agar produksi tidak dimulai tanpa komitmen pelanggan.",
    steps: [
      {
        title: "Buka detail pesanan",
        description:
          "Masuk ke Orders, cari pesanan, lalu klik kode pesanannya untuk membuka halaman detail.",
      },
      {
        title: "Periksa status dan pembayaran",
        description:
          "Lihat kartu status pengerjaan serta ringkasan DP. Pastikan total pembayaran Confirmed sudah mencapai minimal 50% dari total nilai pesanan.",
      },
      {
        title: "Mulai proses produksi",
        description:
          "Klik Mulai Proses Pesanan (Diproses) saat pekerjaan benar-benar dimulai. Jika DP belum cukup, sistem menolak perubahan status.",
      },
      {
        title: "Tandai pesanan selesai",
        description:
          "Setelah produk selesai dan siap diserahkan, klik Tandai Selesai. Tambahkan catatan bila diperlukan.",
      },
      {
        title: "Perbaiki data dengan Edit",
        description:
          "Jika ada kesalahan data, gunakan Edit Pesanan. Jangan menghapus pesanan hanya untuk membatalkan perubahan status.",
      },
    ],
    rules: [
      "Pesanan baru boleh masuk Diproses setelah pembayaran Confirmed minimal 50% dari total nilai pesanan.",
      "Transaksi berstatus Pending belum dihitung sebagai uang masuk. Konfirmasi dulu pembayarannya di halaman Payments.",
      "Alur status tidak boleh dilompati. Baru harus melewati Diproses sebelum Selesai.",
      "Riwayat status dan pembayaran tersimpan untuk audit. Jangan menghapus riwayat tersebut.",
    ],
    link: { to: "/orders", label: "Buka Halaman Orders" },
    keywords:
      "status pengerjaan baru diproses selesai dp 50% minimal mulai proses produksi tombol belum bisa diklik",
  },
  {
    id: "payments",
    number: "04",
    title: "Pencatatan & Verifikasi Pembayaran (Pending, Confirmed, Rejected)",
    icon: Wallet,
    iconClassName: "bg-emerald-50 text-emerald-600 ring-emerald-100",
    summary:
      "Catat DP, pelunasan, atau pembayaran lain, lalu verifikasi transaksi agar hanya dana yang benar-benar diterima yang masuk ke omzet.",
    steps: [
      {
        title: "Buka halaman Payments",
        description:
          "Pilih menu Payments, lalu klik Catat Pembayaran.",
      },
      {
        title: "Pilih pesanan dan tipe pembayaran",
        description:
          "Pilih pesanan dari daftar, tentukan DP, Pelunasan, atau Lainnya, lalu pilih metode Transfer, Cash, atau Lainnya.",
      },
      {
        title: "Isi nominal dan tanggal",
        description:
          "Masukkan nominal yang diterima, tanggal pembayaran, dan catatan bila perlu. Gunakan tombol Isi 50% DP untuk membantu menghitung DP minimal.",
      },
      {
        title: "Simpan sebagai Pending",
        description:
          "Transaksi baru tersimpan dengan status Pending. Status ini berarti pembayaran belum diverifikasi dan belum dihitung sebagai uang masuk.",
      },
      {
        title: "Verifikasi transaksi",
        description:
          "Jika dana sudah diterima, klik Konfirmasi agar status menjadi Confirmed. Jika transaksi tidak valid, klik Tolak agar status menjadi Rejected.",
      },
    ],
    rules: [
      "Hanya transaksi Confirmed yang dihitung sebagai Payment Received.",
      "Pending berarti menunggu verifikasi; Rejected berarti transaksi tidak valid atau dana tidak diterima.",
      "DP minimal 50% dihitung dari total pembayaran Confirmed, bukan dari nominal yang masih Pending.",
      "Jangan menghapus riwayat pembayaran. Untuk koreksi, ubah status menjadi Rejected dan catat transaksi baru bila memang diperlukan.",
    ],
    link: { to: "/payments", label: "Buka Halaman Payments" },
    keywords:
      "pembayaran payment dp pelunasan pending confirmed rejected tolak verifikasi cash transfer nominal catat",
  },
  {
    id: "invoices",
    number: "05",
    title: "Pembuatan Pratinjau & Cetak PDF Invoice",
    icon: FileText,
    iconClassName: "bg-neutral-100 text-neutral-700 ring-neutral-200",
    summary:
      "Invoice dibuat otomatis dari data pesanan dan pembayaran Confirmed, sehingga nomornya selalu konsisten dengan kode pesanan.",
    steps: [
      {
        title: "Buka halaman Invoices",
        description:
          "Pilih menu Invoices. Gunakan kolom pencarian untuk menemukan kode invoice, kode pesanan, atau nama pelanggan.",
      },
      {
        title: "Buka pratinjau",
        description:
          "Klik Pratinjau & Cetak pada baris invoice yang ingin diperiksa.",
      },
      {
        title: "Periksa isi invoice",
        description:
          "Pastikan nama dan kontak pelanggan, daftar item, total nilai, pembayaran Confirmed, dan sisa tagihan sudah benar.",
      },
      {
        title: "Cetak atau simpan PDF",
        description:
          "Klik Cetak / Simpan PDF. Pada dialog cetak, pilih Save as PDF untuk menyimpan file atau pilih printer untuk mencetak.",
      },
      {
        title: "Kirim ke pelanggan",
        description:
          "Simpan file dengan nama yang mengikuti nomor invoice dan nama pelanggan, lalu kirim melalui kanal yang biasa dipakai.",
      },
    ],
    rules: [
      "Invoice dibuat dinamis dari data pesanan dan pembayaran berstatus Confirmed. Tidak ada nomor invoice manual yang terpisah.",
      "Pembayaran Pending atau Rejected tidak akan muncul sebagai pembayaran diterima di invoice.",
      "Mencetak ulang invoice tidak mengubah nomor invoice untuk pesanan yang sama.",
      "Periksa kembali data pelanggan dan item sebelum mengirim invoice, karena invoice menjadi dokumen resmi.",
    ],
    link: { to: "/invoices", label: "Buka Halaman Invoices" },
    keywords:
      "invoice pdf cetak print pratinjau simpan file tagihan pembayaran confirmed kirim",
  },
  {
    id: "analytics",
    number: "06",
    title: "Membaca Dashboard Penjualan & Indikator Kualitas Data",
    icon: BarChart3,
    iconClassName: "bg-rose-50 text-rose-600 ring-rose-100",
    summary:
      "Dashboard dan Sales Analytics merangkum pesanan, uang masuk, sisa tagihan, tren penjualan, serta kualitas data historis.",
    steps: [
      {
        title: "Pilih halaman ringkasan",
        description:
          "Buka Dashboard untuk ringkasan cepat atau Sales Analytics untuk analisis yang lebih lengkap.",
      },
      {
        title: "Atur periode",
        description:
          "Pilih Hari Ini, Minggu Ini, Bulan Ini, atau Custom Range sesuai kebutuhan laporan.",
      },
      {
        title: "Pilih sumber data",
        description:
          "Gunakan Gabungan untuk melihat dua seri terpisah, Operasional ERP untuk data internal, atau Historis DS untuk dataset historis.",
      },
      {
        title: "Baca kartu KPI",
        description:
          "Total Orders adalah jumlah pesanan, Total Order Value adalah nilai bruto pesanan, Payment Received adalah pembayaran Confirmed, dan Outstanding Payment adalah sisa tagihan.",
      },
      {
        title: "Periksa kualitas data",
        description:
          "Banner kualitas data menunjukkan jumlah transaksi historis yang belum terverifikasi dan dikecualikan dari omzet. Jika dataset historis kosong, data operasional tetap berjalan normal.",
      },
    ],
    rules: [
      "Total Order Value dan Payment Received adalah dua angka berbeda. Nilai pesanan bukan uang tunai yang sudah masuk.",
      "Outstanding Payment adalah sisa tagihan pelanggan, bukan pembayaran yang diterima.",
      "Nilai operasional dan historis ditampilkan terpisah. Jangan menjumlahkannya langsung agar tidak terjadi double counting.",
      "Jika filter Historis DS atau Gabungan menampilkan data kosong, periksa banner kualitas data. Halaman tidak akan error dan data operasional tetap dapat dipakai.",
    ],
    link: { to: "/analytics", label: "Buka Sales Analytics" },
    keywords:
      "dashboard analytics penjualan omzet kpi total order value payment received outstanding data quality historis unverified kualitas",
  },
];

const FAQS = [
  {
    id: "faq-dp",
    question: "Kenapa tombol Mulai Proses Pesanan belum bisa diklik?",
    answer:
      "Tombol ini membutuhkan pembayaran Confirmed minimal 50% dari total nilai pesanan. Buka halaman Payments, konfirmasi pembayaran DP yang masih Pending, lalu kembali ke detail pesanan. Jika sudah mencapai 50% tetapi tombol tetap tidak aktif, muat ulang halaman dan pastikan status pesanan masih Baru.",
    keywords: "mulai proses tombol disabled dp 50% status produksi",
  },
  {
    id: "faq-pdf",
    question: "Bagaimana cara menyimpan invoice sebagai file PDF?",
    answer:
      "Buka halaman Invoices, klik Pratinjau & Cetak pada invoice yang dipilih, lalu tekan Cetak / Simpan PDF. Pada dialog cetak browser, pilih tujuan Save as PDF, tentukan lokasi penyimpanan, lalu klik Simpan.",
    keywords: "invoice pdf simpan cetak print browser",
  },
  {
    id: "faq-value",
    question: "Kenapa angka Total Order Value berbeda dengan Payment Received?",
    answer:
      "Total Order Value adalah nilai bruto seluruh pesanan pada periode tersebut. Payment Received hanya menghitung pembayaran berstatus Confirmed. Selisihnya bisa berasal dari pembayaran Pending, DP yang belum lunas, atau sisa tagihan.",
    keywords: "total order value payment received berbeda omzet uang masuk",
  },
  {
    id: "faq-status",
    question: "Apa arti status Pending, Confirmed, dan Rejected?",
    answer:
      "Pending berarti transaksi sudah dicatat tetapi belum diverifikasi. Confirmed berarti dana sudah diterima dan dihitung sebagai uang masuk. Rejected berarti transaksi tidak valid atau dana tidak diterima, sehingga tidak dihitung ke omzet.",
    keywords: "pending confirmed rejected status pembayaran arti tolak",
  },
  {
    id: "faq-pending",
    question: "Apakah transaksi Pending sudah dianggap uang masuk?",
    answer:
      "Belum. Hanya transaksi Confirmed yang dihitung sebagai Payment Received. Konfirmasi transaksi di halaman Payments setelah dana benar-benar diterima.",
    keywords: "pending uang masuk belum dihitung pembayaran",
  },
  {
    id: "faq-historis",
    question: "Kenapa data historis tidak muncul di Sales Analytics?",
    answer:
      "Dataset historis DS mungkin belum tersedia atau belum terverifikasi pada periode tersebut. Periksa banner kualitas data. Data operasional ERP tetap ditampilkan normal; coba pilih filter Gabungan atau Operasional untuk membandingkan.",
    keywords: "historis data science kosong analytics gabungan unverified",
  },
  {
    id: "faq-edit",
    question: "Bagaimana cara mengedit pesanan yang sudah disimpan?",
    answer:
      "Buka Orders, cari pesanan, lalu klik kode pesanannya. Di halaman detail, klik Edit, ubah data yang perlu dikoreksi, lalu klik Simpan Perubahan. Hindari menghapus pesanan karena riwayat status dan pembayarannya ikut hilang.",
    keywords: "edit pesanan salah ubah simpan perubahan",
  },
  {
    id: "faq-multi",
    question: "Bagaimana cara menambah lebih dari satu item dalam satu pesanan?",
    answer:
      "Pada formulir pesanan, isi item pertama di bagian Daftar Item Produk, lalu klik Tambah Item. Ulangi untuk setiap item. Pastikan total rincian ukuran setiap item sama dengan jumlahnya sebelum menyimpan.",
    keywords: "tambah item multi item produk pesanan jumlah",
  },
  {
    id: "faq-invoice",
    question: "Kenapa invoice tidak ditemukan?",
    answer:
      "Pastikan pesanan masih aktif dan Anda membuka invoice dari daftar Invoices. Invoice dibuat dari pesanan yang tersimpan; jika pesanan sudah tidak tersedia, invoice juga tidak dapat ditampilkan. Periksa kembali kode pesanan atau nama pelanggan.",
    keywords: "invoice tidak ditemukan error pesanan",
  },
  {
    id: "faq-login",
    question: "Apa yang harus dilakukan jika login gagal?",
    answer:
      "Periksa kembali email dan password, termasuk huruf besar-kecil. Jika pesan menunjukkan masalah koneksi, pastikan jaringan dan server tersedia. Jika masih gagal, hubungi admin internal dan jangan membagikan password Anda.",
    keywords: "login gagal email password akses admin",
  },
];

const TOPICS = [
  ...CHAPTERS.map((chapter) => ({
    id: chapter.id,
    title: chapter.title,
    icon: chapter.icon,
    meta: `Bab ${chapter.number}`,
  })),
  {
    id: "faq",
    title: "FAQ Kendala Umum",
    icon: CircleHelp,
    meta: "Tanya jawab",
  },
];

const QUICK_SEARCHES = ["DP", "Invoice", "PDF", "Tolak", "Status"];

const ADMIN_WHATSAPP = getWhatsAppNumber(BUSINESS_INFO.contact);

function toHaystack(values) {
  return values.filter(Boolean).join(" ").toLowerCase();
}

function chapterHaystack(chapter) {
  return toHaystack([
    chapter.title,
    chapter.summary,
    chapter.keywords,
    chapter.link.label,
    ...chapter.steps.flatMap((step) => [step.title, step.description]),
    ...chapter.rules,
  ]);
}

function faqHaystack(faq) {
  return toHaystack([faq.question, faq.answer, faq.keywords]);
}

function matchesQuery(haystack, query) {
  if (!query) return true;
  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((token) => haystack.includes(token));
}

function ChapterCard({ chapter, isActive }) {
  const Icon = chapter.icon;

  return (
    <section
      id={chapter.id}
      aria-labelledby={`${chapter.id}-title`}
      className="scroll-mt-4"
    >
      <Card
        className={cn(
          "gap-0 border-neutral-200/80 bg-white py-0 shadow-xs transition-shadow",
          isActive && "ring-1 ring-neutral-300/70",
        )}
      >
        <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "flex size-10 shrink-0 items-center justify-center rounded-xl ring-1",
                chapter.iconClassName,
              )}
            >
              <Icon className="size-5" aria-hidden="true" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                  Bab {chapter.number}
                </span>
                {isActive && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-800">
                    <span
                      className="size-1.5 rounded-full bg-neutral-950"
                      aria-hidden="true"
                    />
                    Sedang dibaca
                  </span>
                )}
              </div>
              <CardTitle
                id={`${chapter.id}-title`}
                className="mt-1 text-lg leading-snug text-neutral-900"
              >
                {chapter.title}
              </CardTitle>
              <CardDescription className="mt-1.5 leading-relaxed text-neutral-500">
                {chapter.summary}
              </CardDescription>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4 p-4 sm:p-5">
          <ol className="space-y-3">
            {chapter.steps.map((step, index) => (
              <li key={`${chapter.id}-step-${index}`} className="flex gap-3">
                <span className="font-mono-num mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-[11px] font-bold text-neutral-800 ring-1 ring-neutral-200">
                  {index + 1}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-neutral-800">
                    {step.title}
                  </p>
                  <p className="mt-0.5 text-sm leading-relaxed text-neutral-500">
                    {step.description}
                  </p>
                </div>
              </li>
            ))}
          </ol>

          <div className="rounded-lg border border-amber-200/80 bg-amber-50/60 p-3.5">
            <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
              <AlertTriangle className="size-4 shrink-0" aria-hidden="true" />
              Aturan Penting
            </p>
            <ul className="mt-2 space-y-1.5">
              {chapter.rules.map((rule, index) => (
                <li
                  key={`${chapter.id}-rule-${index}`}
                  className="flex gap-2 text-xs leading-relaxed text-amber-800/90"
                >
                  <span
                    className="mt-1.5 size-1.5 shrink-0 rounded-full bg-amber-500"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">{rule}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col gap-2 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="flex items-center gap-1.5 text-[11px] leading-relaxed text-neutral-400">
              <ShieldCheck className="size-3.5 shrink-0" aria-hidden="true" />
              Ikuti langkah berurutan agar data tetap konsisten.
            </p>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="w-full bg-white sm:w-auto"
            >
              <Link to={chapter.link.to}>
                {chapter.link.label}
                <ArrowRight className="size-3.5" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </section>
  );
}

function FaqItem({ faq, isOpen, onToggle }) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-lg border transition-colors",
        isOpen
          ? "border-neutral-300 bg-neutral-50/60"
          : "border-neutral-200 bg-white",
      )}
    >
      <button
        type="button"
        id={`${faq.id}-trigger`}
        aria-expanded={isOpen}
        aria-controls={`${faq.id}-panel`}
        onClick={onToggle}
        className="flex w-full items-start justify-between gap-3 px-3.5 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200"
      >
        <span className="min-w-0 text-sm font-medium text-neutral-800">
          {faq.question}
        </span>
        <ChevronDown
          className={cn(
            "mt-0.5 size-4 shrink-0 text-neutral-400 transition-transform",
            isOpen && "rotate-180 text-neutral-700",
          )}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          id={`${faq.id}-panel`}
          role="region"
          aria-labelledby={`${faq.id}-trigger`}
          className="border-t border-neutral-200/70 px-3.5 py-3 text-xs leading-relaxed text-neutral-600"
        >
          {faq.answer}
        </div>
      )}
    </div>
  );
}

export function GuidePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState(CHAPTERS[0].id);
  const [openFaqIds, setOpenFaqIds] = useState(
    () => new Set([FAQS[0].id]),
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredChapters = useMemo(() => {
    if (!normalizedQuery) return CHAPTERS;
    return CHAPTERS.filter((chapter) =>
      matchesQuery(chapterHaystack(chapter), normalizedQuery),
    );
  }, [normalizedQuery]);

  const filteredFaqs = useMemo(() => {
    if (!normalizedQuery) return FAQS;
    return FAQS.filter((faq) =>
      matchesQuery(faqHaystack(faq), normalizedQuery),
    );
  }, [normalizedQuery]);

  const visibleTopics = useMemo(() => {
    if (!normalizedQuery) return TOPICS;

    const chapterIds = new Set(filteredChapters.map((chapter) => chapter.id));
    return TOPICS.filter((topic) =>
      topic.id === "faq"
        ? filteredFaqs.length > 0
        : chapterIds.has(topic.id),
    );
  }, [normalizedQuery, filteredChapters, filteredFaqs]);

  const visibleSectionIds = useMemo(() => {
    const ids = filteredChapters.map((chapter) => chapter.id);
    if (filteredFaqs.length > 0) ids.push("faq");
    return ids;
  }, [filteredChapters, filteredFaqs]);

  const visibleSectionKey = visibleSectionIds.join("|");
  const resolvedActiveSection = visibleSectionIds.includes(activeSection)
    ? activeSection
    : visibleSectionIds[0];

  const hasResults = visibleSectionIds.length > 0;
  const resultLabel = normalizedQuery
    ? `${filteredChapters.length} bab · ${filteredFaqs.length} FAQ cocok`
    : `${CHAPTERS.length} bab · ${FAQS.length} FAQ`;

  useEffect(() => {
    if (!normalizedQuery) return;
    setOpenFaqIds(new Set(filteredFaqs.map((faq) => faq.id)));
  }, [normalizedQuery, filteredFaqs]);

  useEffect(() => {
    const root = document.querySelector("main");
    const ids = visibleSectionKey ? visibleSectionKey.split("|") : [];
    const sections = ids
      .map((id) => document.getElementById(id))
      .filter(Boolean);

    if (!root || sections.length === 0) return undefined;

    const observer = new IntersectionObserver(
      (entries) => {
        const intersecting = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) => a.boundingClientRect.top - b.boundingClientRect.top,
          );

        if (intersecting.length > 0) {
          setActiveSection(intersecting[0].target.id);
        }
      },
      { root, rootMargin: "-12% 0px -70% 0px", threshold: 0 },
    );

    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [visibleSectionKey]);

  const handleTopicClick = useCallback((id) => {
    setActiveSection(id);
    const section = document.getElementById(id);
    section?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleClearSearch = useCallback(() => {
    setSearchQuery("");
  }, []);

  const toggleFaq = useCallback((id) => {
    setOpenFaqIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }, []);

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Panduan Penggunaan Sistem"
        description="Petunjuk operasional langkah demi langkah untuk pengelolaan pesanan, pembayaran, invoice, dan analitik Sevenluck ERP"
        action={
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-neutral-200 bg-white px-3 py-1.5 text-xs font-medium text-neutral-600 shadow-xs">
            <BookOpen className="size-3.5 text-neutral-700" aria-hidden="true" />
            {CHAPTERS.length} bab · {FAQS.length} FAQ
          </span>
        }
      />

      <Card className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs">
        <CardContent className="space-y-3 p-4 sm:p-5">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="relative min-w-0 flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-neutral-400"
                aria-hidden="true"
              />
              <Input
                type="text"
                inputMode="search"
                enterKeyHint="search"
                autoComplete="off"
                aria-label="Cari panduan atau FAQ"
                placeholder="Cari panduan atau FAQ, mis. DP, Invoice, PDF, Tolak..."
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                className="h-11 bg-white pl-9 pr-10"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  aria-label="Hapus pencarian"
                  className="absolute right-2 top-1/2 inline-flex size-7 -translate-y-1/2 items-center justify-center rounded-full text-neutral-400 transition-colors hover:bg-neutral-100 hover:text-neutral-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200"
                >
                  <X className="size-4" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="flex shrink-0 items-center gap-2 text-xs text-neutral-500">
              <BookOpen className="size-4 text-neutral-400" aria-hidden="true" />
              <span>{resultLabel}</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 border-t border-neutral-100 pt-3">
            <span className="mr-0.5 text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
              Kata kunci cepat
            </span>
            {QUICK_SEARCHES.map((term) => {
              const isActive = normalizedQuery === term.toLowerCase();

              return (
                <button
                  key={term}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setSearchQuery(term)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200",
                    isActive
                      ? "border-neutral-900 bg-neutral-950 text-white"
                      : "border-neutral-200 bg-white text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700",
                  )}
                >
                  {term}
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <aside className="min-w-0 lg:col-span-4">
          <div className="space-y-4">
            <Card className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs">
              <CardHeader className="border-b border-neutral-200/80 px-4 py-4">
                <div className="flex items-center gap-2">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700">
                    <ListChecks className="size-4" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <CardTitle className="text-base text-neutral-900">
                      Daftar Isi
                    </CardTitle>
                    <CardDescription className="mt-0.5 text-xs text-neutral-500">
                      Pilih topik untuk melompat ke langkahnya.
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="p-2">
                {visibleTopics.length === 0 ? (
                  <p className="px-3 py-6 text-center text-xs leading-relaxed text-neutral-500">
                    Tidak ada topik yang cocok dengan pencarian.
                  </p>
                ) : (
                  <nav aria-label="Daftar isi panduan">
                    <ul className="space-y-0.5">
                      {visibleTopics.map((topic) => {
                        const Icon = topic.icon;
                        const isActive =
                          resolvedActiveSection === topic.id;

                        return (
                          <li key={topic.id}>
                            <button
                              type="button"
                              aria-current={
                                isActive ? "location" : undefined
                              }
                              onClick={() => handleTopicClick(topic.id)}
                              className={cn(
                                "group flex w-full min-w-0 items-center gap-2.5 rounded-lg px-2.5 py-2 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-200",
                                isActive
                                  ? "bg-neutral-100 text-neutral-900"
                                  : "text-neutral-600 hover:bg-neutral-50 hover:text-neutral-900",
                              )}
                            >
                              <span
                                className={cn(
                                  "flex size-8 shrink-0 items-center justify-center rounded-lg border transition-colors",
                                  isActive
                                    ? "border-neutral-300 bg-white text-neutral-700"
                                    : "border-neutral-200 bg-neutral-50 text-neutral-500 group-hover:text-neutral-700",
                                )}
                              >
                                <Icon
                                  className="size-4"
                                  aria-hidden="true"
                                />
                              </span>

                              <span className="min-w-0 flex-1">
                                <span className="block text-sm font-medium leading-snug">
                                  {topic.title}
                                </span>
                                <span className="mt-0.5 block text-[10px] uppercase tracking-wide text-neutral-400">
                                  {topic.meta}
                                </span>
                              </span>

                              <span
                                className={cn(
                                  "size-1.5 shrink-0 rounded-full transition-colors",
                                  isActive
                                    ? "bg-neutral-950"
                                    : "bg-transparent",
                                )}
                                aria-hidden="true"
                              />
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </nav>
                )}
              </CardContent>

              <div className="border-t border-neutral-100 px-4 py-3">
                <p className="text-[11px] leading-relaxed text-neutral-400">
                  Indikator biru menandai bagian yang sedang dibaca.
                </p>
              </div>
            </Card>

            <Card className="gap-0 overflow-hidden border-neutral-200/80 bg-gradient-to-br from-neutral-100 via-white to-white py-0 shadow-xs">
              <CardContent className="p-4 sm:p-5">
                <div className="flex items-start gap-3">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-950 text-white shadow-xs">
                    <LifeBuoy className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="text-sm font-semibold text-neutral-900">
                      Butuh bantuan cepat?
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-neutral-500">
                      Hubungi admin internal jika akses akun, data pesanan,
                      atau status pembayaran tidak sesuai panduan.
                    </p>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {ADMIN_WHATSAPP ? (
                    <Button
                      asChild
                      className="w-full bg-neutral-950 text-white shadow-xs hover:bg-neutral-800"
                    >
                      <a
                        href={`https://wa.me/${ADMIN_WHATSAPP}`}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <MessageCircle
                          className="size-4"
                          aria-hidden="true"
                        />
                        Hubungi Admin Internal
                      </a>
                    </Button>
                  ) : (
                    <div className="rounded-md border border-neutral-200 bg-white px-3 py-2 text-xs text-neutral-600">
                      {BUSINESS_INFO.contact}
                    </div>
                  )}

                  <p className="text-center text-[11px] text-neutral-500">
                    Kontak admin:{" "}
                    <span className="font-mono-num font-semibold text-neutral-700">
                      {BUSINESS_INFO.contact}
                    </span>
                  </p>
                </div>

                <div className="mt-3 rounded-lg border border-neutral-200 bg-white/80 px-3 py-2">
                  <p className="text-[11px] leading-relaxed text-neutral-500">
                    Sertakan kode pesanan atau nomor invoice agar admin dapat
                    memeriksa lebih cepat.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </aside>

        <div className="min-w-0 space-y-6 lg:col-span-8">
          {!hasResults ? (
            <EmptyState
              icon={SearchX}
              title="Panduan tidak ditemukan"
              description={`Tidak ada bab atau FAQ yang cocok dengan "${searchQuery.trim()}". Coba kata kunci lain seperti DP, Invoice, PDF, Tolak, atau Status.`}
              action={
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleClearSearch}
                >
                  <X className="size-4" aria-hidden="true" />
                  Hapus pencarian
                </Button>
              }
            />
          ) : (
            <>
              {filteredChapters.map((chapter) => (
                <ChapterCard
                  key={chapter.id}
                  chapter={chapter}
                  isActive={resolvedActiveSection === chapter.id}
                />
              ))}

              {filteredFaqs.length > 0 && (
                <section
                  id="faq"
                  aria-labelledby="faq-title"
                  className="scroll-mt-4"
                >
                  <Card className="gap-0 border-neutral-200/80 bg-white py-0 shadow-xs">
                    <CardHeader className="border-b border-neutral-200/80 px-4 py-4 sm:px-5">
                      <div className="flex items-start gap-3">
                        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-neutral-600 ring-1 ring-slate-200">
                          <CircleHelp
                            className="size-5"
                            aria-hidden="true"
                          />
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-mono-num text-[11px] font-semibold uppercase tracking-wide text-neutral-400">
                              Tanya jawab
                            </span>
                            {resolvedActiveSection === "faq" && (
                              <span className="inline-flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 text-[10px] font-semibold text-neutral-800">
                                <span
                                  className="size-1.5 rounded-full bg-neutral-950"
                                  aria-hidden="true"
                                />
                                Sedang dibaca
                              </span>
                            )}
                          </div>
                          <CardTitle
                            id="faq-title"
                            className="mt-1 text-lg leading-snug text-neutral-900"
                          >
                            Pertanyaan yang Sering Diajukan
                          </CardTitle>
                          <CardDescription className="mt-1.5 leading-relaxed text-neutral-500">
                            Kendala umum saat memakai Sevenluck ERP dan cara
                            mengatasinya.
                          </CardDescription>
                        </div>
                      </div>
                    </CardHeader>

                    <CardContent className="space-y-2 p-3 sm:p-4">
                      {filteredFaqs.map((faq) => (
                        <FaqItem
                          key={faq.id}
                          faq={faq}
                          isOpen={openFaqIds.has(faq.id)}
                          onToggle={() => toggleFaq(faq.id)}
                        />
                      ))}
                    </CardContent>
                  </Card>
                </section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default GuidePage;
