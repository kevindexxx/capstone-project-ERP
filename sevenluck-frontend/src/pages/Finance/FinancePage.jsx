import { useEffect, useMemo, useState } from "react";
import {
  Bar,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  AlertTriangle,
  CalendarRange,
  Landmark,
  Pencil,
  PiggyBank,
  Plus,
  RefreshCcw,
  Trash2,
  TrendingDown,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { useForm } from "react-hook-form";

import { ConfirmModal } from "@/components/shared/ConfirmModal";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  useCashflowTrend,
  useCreateExpense,
  useDeleteExpense,
  useExpenses,
  useFinanceSummary,
  useOpeningBalance,
  useSetOpeningBalance,
  useUpdateExpense,
} from "@/hooks/useFinance";
import { cn } from "@/utils/cn";
import { parseApiError } from "@/utils/errorHandler";
import { formatRupiah, formatDate } from "@/utils/formatters";

const EXPENSE_CATEGORIES = [
  "Bahan Baku",
  "Sablon & Tinta",
  "Operasional",
  "Gaji & Upah",
  "Pengiriman",
  "Peralatan",
  "Lainnya",
];

const PAYMENT_METHODS = ["Transfer", "Cash", "Lainnya"];

function toIsoDate(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function startOfWeekMonday(date) {
  const d = new Date(date);
  const day = d.getDay(); // 0 Sun
  const diff = day === 0 ? -6 : 1 - day;
  d.setDate(d.getDate() + diff);
  d.setHours(0, 0, 0, 0);
  return d;
}

function getPresetRange(preset) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  if (preset === "today") {
    const iso = toIsoDate(today);
    return { start_date: iso, end_date: iso };
  }
  if (preset === "week") {
    const start = startOfWeekMonday(today);
    return { start_date: toIsoDate(start), end_date: toIsoDate(today) };
  }
  if (preset === "month") {
    const start = new Date(today.getFullYear(), today.getMonth(), 1);
    return { start_date: toIsoDate(start), end_date: toIsoDate(today) };
  }
  return { start_date: "", end_date: "" }; // all_time
}

function formatCompactCurrency(value) {
  const n = Number(value || 0);
  const abs = Math.abs(n);
  if (abs >= 1_000_000_000) return `Rp ${(n / 1_000_000_000).toFixed(1)}M`;
  if (abs >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1)}jt`;
  if (abs >= 1_000) return `Rp ${(n / 1_000).toFixed(0)}rb`;
  return formatRupiah(n);
}

function ChartTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-neutral-200 bg-white px-3 py-2 text-xs shadow-md">
      <p className="mb-1 font-semibold text-neutral-800">{label}</p>
      {payload.map((entry) => (
        <p key={entry.dataKey} className="flex items-center justify-between gap-4" style={{ color: entry.color }}>
          <span>{entry.name}</span>
          <span className="font-mono-num font-semibold">{formatRupiah(entry.value)}</span>
        </p>
      ))}
    </div>
  );
}

function KpiCard({ title, value, subtitle, icon: Icon, tone = "default" }) {
  const toneClass =
    tone === "dark"
      ? "bg-neutral-950 text-white border-neutral-950"
      : tone === "positive"
        ? "bg-emerald-50 border-emerald-200"
        : tone === "negative"
          ? "bg-rose-50 border-rose-200"
          : "bg-white border-neutral-200";

  const valueClass =
    tone === "dark"
      ? "text-yellow-300"
      : tone === "positive"
        ? "text-emerald-700"
        : tone === "negative"
          ? "text-rose-700"
          : "text-neutral-950";

  const labelClass = tone === "dark" ? "text-neutral-300" : "text-neutral-500";
  const iconWrap =
    tone === "dark"
      ? "bg-yellow-300 text-neutral-950"
      : tone === "positive"
        ? "bg-emerald-100 text-emerald-700"
        : tone === "negative"
          ? "bg-rose-100 text-rose-700"
          : "bg-neutral-100 text-neutral-700";

  return (
    <Card className={cn("rounded-xl shadow-sm", toneClass)}>
      <CardContent className="p-4 sm:p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className={cn("text-[11px] font-semibold uppercase tracking-wider", labelClass)}>
              {title}
            </p>
            <p className={cn("mt-2 font-mono-num text-2xl font-bold tracking-tight sm:text-3xl", valueClass)}>
              {value}
            </p>
            {subtitle ? (
              <p className={cn("mt-2 text-xs leading-relaxed", labelClass)}>{subtitle}</p>
            ) : null}
          </div>
          <span className={cn("inline-flex size-10 shrink-0 items-center justify-center rounded-xl", iconWrap)}>
            <Icon className="size-5" aria-hidden="true" />
          </span>
        </div>
      </CardContent>
    </Card>
  );
}

function PresetButton({ active, children, ...props }) {
  return (
    <button
      type="button"
      className={cn(
        "rounded-lg px-3 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-neutral-900",
        active
          ? "bg-neutral-950 text-yellow-300"
          : "bg-white text-neutral-600 border border-neutral-200 hover:bg-neutral-50 hover:text-neutral-900"
      )}
      {...props}
    >
      {children}
    </button>
  );
}

function OpeningBalanceModal({ open, onOpenChange, initialValue }) {
  const setOpeningBalance = useSetOpeningBalance();
  const [serverError, setServerError] = useState(null);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      opening_balance: initialValue?.opening_balance ?? 0,
      effective_date: initialValue?.effective_date || toIsoDate(new Date()),
      notes: initialValue?.notes || "",
    },
  });

  useEffect(() => {
    if (open) {
      reset({
        opening_balance: initialValue?.opening_balance ?? 0,
        effective_date: initialValue?.effective_date || toIsoDate(new Date()),
        notes: initialValue?.notes || "",
      });
      setServerError(null);
    }
  }, [open, initialValue, reset]);

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    setOpeningBalance.mutate(
      {
        opening_balance: Number(values.opening_balance),
        effective_date: values.effective_date,
        notes: values.notes?.trim() || null,
      },
      {
        onSuccess: () => onOpenChange(false),
        onError: (err) => setServerError(parseApiError(err)),
      }
    );
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !setOpeningBalance.isPending && onOpenChange(v)}>
      <DialogContent className="max-w-md rounded-xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Landmark className="size-4" aria-hidden="true" />
            Atur Saldo Awal
          </DialogTitle>
          <DialogDescription>
            Saldo awal menjadi titik mulai perhitungan Total Saldo Saat Ini. Transaksi sebelum tanggal efektif dianggap sudah tercakup di saldo awal.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {serverError.message}
            </div>
          )}

          <div>
            <Label htmlFor="opening_balance" className="text-xs font-medium">
              Saldo Awal (Rp) <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="opening_balance"
              type="number"
              min="0"
              step="1"
              className={cn("mt-2", errors.opening_balance && "border-rose-300")}
              disabled={setOpeningBalance.isPending}
              {...register("opening_balance", {
                required: "Saldo awal wajib diisi.",
                min: { value: 0, message: "Saldo awal tidak boleh negatif." },
                valueAsNumber: true,
              })}
            />
            {errors.opening_balance && (
              <p className="mt-1.5 text-xs text-rose-600">{errors.opening_balance.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="effective_date" className="text-xs font-medium">
              Tanggal Efektif <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="effective_date"
              type="date"
              className={cn("mt-2", errors.effective_date && "border-rose-300")}
              disabled={setOpeningBalance.isPending}
              {...register("effective_date", { required: "Tanggal efektif wajib diisi." })}
            />
            {errors.effective_date && (
              <p className="mt-1.5 text-xs text-rose-600">{errors.effective_date.message}</p>
            )}
          </div>

          <div>
            <Label htmlFor="notes" className="text-xs font-medium">Catatan (opsional)</Label>
            <Textarea
              id="notes"
              rows={3}
              placeholder="Contoh: saldo kas awal pembukuan ERP"
              className="mt-2"
              disabled={setOpeningBalance.isPending}
              {...register("notes")}
            />
          </div>

          <DialogFooter className="gap-2 sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={setOpeningBalance.isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={setOpeningBalance.isPending}>
              {setOpeningBalance.isPending ? "Menyimpan..." : "Simpan Saldo Awal"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

function ExpenseFormModal({ open, onOpenChange, expense }) {
  const isEdit = Boolean(expense?.id);
  const createExpense = useCreateExpense();
  const updateExpense = useUpdateExpense();
  const isPending = createExpense.isPending || updateExpense.isPending;
  const [serverError, setServerError] = useState(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      expense_date: toIsoDate(new Date()),
      category: "Bahan Baku",
      description: "",
      amount: "",
      payment_method: "Cash",
      notes: "",
    },
  });

  useEffect(() => {
    if (!open) return;
    reset({
      expense_date: expense?.expense_date || toIsoDate(new Date()),
      category: expense?.category || "Bahan Baku",
      description: expense?.description || "",
      amount: expense?.amount ?? "",
      payment_method: expense?.payment_method || "Cash",
      notes: expense?.notes || "",
    });
    setServerError(null);
  }, [open, expense, reset]);

  const onSubmit = handleSubmit((values) => {
    setServerError(null);
    const payload = {
      expense_date: values.expense_date,
      category: values.category,
      description: values.description.trim(),
      amount: Number(values.amount),
      payment_method: values.payment_method,
      notes: values.notes?.trim() || null,
    };

    const mutation = isEdit
      ? updateExpense.mutateAsync({ id: expense.id, payload })
      : createExpense.mutateAsync(payload);

    mutation
      .then(() => onOpenChange(false))
      .catch((err) => setServerError(parseApiError(err)));
  });

  return (
    <Dialog open={open} onOpenChange={(v) => !isPending && onOpenChange(v)}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Pengeluaran" : "Catat Pengeluaran"}</DialogTitle>
          <DialogDescription>
            {isEdit ? "Perbarui detail transaksi pengeluaran." : "Catat transaksi pengeluaran usaha baru."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={onSubmit} className="space-y-4" noValidate>
          {serverError && (
            <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700">
              {serverError.message}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="expense_date" className="text-xs font-medium">
                Tanggal <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="expense_date"
                type="date"
                className={cn("mt-2", errors.expense_date && "border-rose-300")}
                disabled={isPending}
                {...register("expense_date", { required: "Tanggal pengeluaran wajib diisi." })}
              />
              {errors.expense_date && <p className="mt-1.5 text-xs text-rose-600">{errors.expense_date.message}</p>}
            </div>

            <div>
              <Label htmlFor="amount" className="text-xs font-medium">
                Nominal (Rp) <span className="text-rose-500">*</span>
              </Label>
              <Input
                id="amount"
                type="number"
                min="1"
                step="1"
                placeholder="0"
                className={cn("mt-2", errors.amount && "border-rose-300")}
                disabled={isPending}
                {...register("amount", {
                  required: "Nominal wajib diisi.",
                  valueAsNumber: true,
                  validate: (v) => (Number(v) > 0 ? true : "Nominal harus lebih dari 0."),
                })}
              />
              {errors.amount && <p className="mt-1.5 text-xs text-rose-600">{errors.amount.message}</p>}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="category" className="text-xs font-medium">
                Kategori <span className="text-rose-500">*</span>
              </Label>
              <select
                id="category"
                className={cn(
                  "mt-2 flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200",
                  errors.category && "border-rose-300"
                )}
                disabled={isPending}
                {...register("category", { required: "Kategori wajib dipilih." })}
              >
                {EXPENSE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              {errors.category && <p className="mt-1.5 text-xs text-rose-600">{errors.category.message}</p>}
            </div>

            <div>
              <Label htmlFor="payment_method" className="text-xs font-medium">
                Metode Pembayaran <span className="text-rose-500">*</span>
              </Label>
              <select
                id="payment_method"
                className={cn(
                  "mt-2 flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200",
                  errors.payment_method && "border-rose-300"
                )}
                disabled={isPending}
                {...register("payment_method", { required: "Metode pembayaran wajib dipilih." })}
              >
                {PAYMENT_METHODS.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              {errors.payment_method && <p className="mt-1.5 text-xs text-rose-600">{errors.payment_method.message}</p>}
            </div>
          </div>

          <div>
            <Label htmlFor="description" className="text-xs font-medium">
              Deskripsi / Keperluan <span className="text-rose-500">*</span>
            </Label>
            <Input
              id="description"
              placeholder="Contoh: Beli kain cotton combed 30s 2 roll"
              className={cn("mt-2", errors.description && "border-rose-300")}
              disabled={isPending}
              {...register("description", {
                required: "Deskripsi wajib diisi.",
                minLength: { value: 3, message: "Deskripsi minimal 3 karakter." },
                maxLength: { value: 150, message: "Deskripsi maksimal 150 karakter." },
              })}
            />
            {errors.description && <p className="mt-1.5 text-xs text-rose-600">{errors.description.message}</p>}
          </div>

          <div>
            <Label htmlFor="expense_notes" className="text-xs font-medium">Catatan Tambahan (opsional)</Label>
            <Textarea
              id="expense_notes"
              rows={3}
              placeholder="Catatan internal (opsional)"
              className="mt-2"
              disabled={isPending}
              {...register("notes", { maxLength: { value: 1000, message: "Catatan maksimal 1000 karakter." } })}
            />
            {errors.notes && <p className="mt-1.5 text-xs text-rose-600">{errors.notes.message}</p>}
          </div>

          <DialogFooter className="gap-2 sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Batal
            </Button>
            <Button type="submit" disabled={isPending}>
              {isPending ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Catat Pengeluaran"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function FinancePage() {
  const [preset, setPreset] = useState("month");
  const [customStart, setCustomStart] = useState("");
  const [customEnd, setCustomEnd] = useState("");
  const [grouping, setGrouping] = useState("day");

  // expense filters
  const [expenseSearch, setExpenseSearch] = useState("");
  const [expenseCategory, setExpenseCategory] = useState("all");
  const [expenseMethod, setExpenseMethod] = useState("all");
  const [expensePage, setExpensePage] = useState(1);

  // modals
  const [openingOpen, setOpeningOpen] = useState(false);
  const [expenseModalOpen, setExpenseModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const activeRange = useMemo(() => {
    if (preset === "custom") {
      return { start_date: customStart, end_date: customEnd };
    }
    return getPresetRange(preset);
  }, [preset, customStart, customEnd]);

  const periodParams = useMemo(() => {
    const p = {};
    if (activeRange.start_date) p.start_date = activeRange.start_date;
    if (activeRange.end_date) p.end_date = activeRange.end_date;
    return p;
  }, [activeRange]);

  const trendParams = useMemo(() => ({ ...periodParams, period: grouping }), [periodParams, grouping]);

  const expenseParams = useMemo(() => {
    const p = { ...periodParams, page: expensePage, limit: 20 };
    if (expenseSearch.trim()) p.search = expenseSearch.trim();
    if (expenseCategory !== "all") p.category = expenseCategory;
    if (expenseMethod !== "all") p.payment_method = expenseMethod;
    return p;
  }, [periodParams, expenseSearch, expenseCategory, expenseMethod, expensePage]);

  const summaryQuery = useFinanceSummary(periodParams);
  const trendQuery = useCashflowTrend(trendParams);
  const openingQuery = useOpeningBalance();
  const expensesQuery = useExpenses(expenseParams);
  const deleteExpense = useDeleteExpense();

  const summary = summaryQuery.data;
  const balance = summary?.balance || {};
  const periodSummary = summary?.period_summary || {};
  const trendData = trendQuery.data?.trend || [];
  const expenseByCategory = trendQuery.data?.expense_by_category || [];
  const expenses = expensesQuery.data?.items || [];
  const expenseMeta = expensesQuery.data?.meta || { page: 1, total: 0, total_pages: 1 };

  const netProfit = Number(periodSummary.net_profit || 0);
  const netTone = netProfit < 0 ? "negative" : "positive";
  const netIcon = netProfit < 0 ? TrendingDown : TrendingUp;

  const handlePresetChange = (next) => {
    setPreset(next);
    setExpensePage(1);
  };

  const handleApplyCustom = () => {
    setPreset("custom");
    setExpensePage(1);
  };

  const openCreateExpense = () => {
    setEditingExpense(null);
    setExpenseModalOpen(true);
  };

  const openEditExpense = (row) => {
    setEditingExpense(row);
    setExpenseModalOpen(true);
  };

  const handleDelete = () => {
    if (!deleteTarget?.id) return;
    deleteExpense.mutate(deleteTarget.id, {
      onSuccess: () => setDeleteTarget(null),
      onError: () => setDeleteTarget(null),
    });
  };

  const isLoading = summaryQuery.isLoading;
  const isError = summaryQuery.isError;

  return (
    <div className="w-full space-y-5">
      <PageHeader
        title="Keuangan & Arus Kas"
        description="Pantau saldo kas, pemasukan terkonfirmasi, pengeluaran, dan laba bersih usaha."
        action={
          <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
            <Button type="button" variant="outline" className="w-full sm:w-auto" onClick={() => setOpeningOpen(true)}>
              <Landmark className="size-4" aria-hidden="true" />
              Atur Saldo Awal
            </Button>
            <Button type="button" className="w-full sm:w-auto" onClick={openCreateExpense}>
              <Plus className="size-4" aria-hidden="true" />
              Catat Pengeluaran
            </Button>
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-4">
          <LoadingSkeleton preset="kpi" />
          <LoadingSkeleton preset="chart" />
          <LoadingSkeleton preset="table" />
        </div>
      ) : isError ? (
        <ErrorState
          message={parseApiError(summaryQuery.error).message}
          onRetry={() => {
            summaryQuery.refetch();
            trendQuery.refetch();
            expensesQuery.refetch();
          }}
          isRetrying={summaryQuery.isFetching}
        />
      ) : (
        <>
          {/* KPI */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KpiCard
              title="Total Saldo Saat Ini"
              value={formatRupiah(balance.current_balance || 0)}
              subtitle={
                balance.is_configured
                  ? `Saldo awal ${formatRupiah(balance.opening_balance)} per ${formatDate(balance.effective_date)}`
                  : "Saldo awal belum diatur. Klik \"Atur Saldo Awal\" agar posisi kas akurat."
              }
              icon={Wallet}
              tone="dark"
            />
            <KpiCard
              title="Pemasukan Terkonfirmasi"
              value={formatRupiah(periodSummary.sales_income || 0)}
              subtitle="Pembayaran Confirmed pada periode aktif"
              icon={PiggyBank}
            />
            <KpiCard
              title="Total Pengeluaran"
              value={formatRupiah(periodSummary.total_expenses || 0)}
              subtitle={`${periodSummary.expense_count || 0} transaksi pengeluaran`}
              icon={TrendingDown}
            />
            <KpiCard
              title="Hasil Penjualan Bersih"
              value={formatRupiah(netProfit)}
              subtitle={
                periodSummary.sales_income > 0
                  ? `Margin bersih ${periodSummary.net_margin_percent}%`
                  : netProfit < 0
                    ? "Defisit pada periode ini"
                    : "Belum ada pemasukan pada periode ini"
              }
              icon={netIcon}
              tone={netTone}
            />
          </div>

          {/* Filter toolbar */}
          <Card className="rounded-xl border-neutral-200 shadow-sm">
            <CardContent className="flex flex-col gap-4 p-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Periode</p>
                <div className="flex flex-wrap gap-2">
                  <PresetButton active={preset === "today"} onClick={() => handlePresetChange("today")}>Hari Ini</PresetButton>
                  <PresetButton active={preset === "week"} onClick={() => handlePresetChange("week")}>Minggu Ini</PresetButton>
                  <PresetButton active={preset === "month"} onClick={() => handlePresetChange("month")}>Bulan Ini</PresetButton>
                  <PresetButton active={preset === "all_time"} onClick={() => handlePresetChange("all_time")}>Semua Waktu</PresetButton>
                </div>
              </div>

              <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
                <div>
                  <Label htmlFor="start_date" className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Dari</Label>
                  <Input id="start_date" type="date" value={customStart} onChange={(e) => setCustomStart(e.target.value)} className="mt-1 h-9" />
                </div>
                <div>
                  <Label htmlFor="end_date" className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Sampai</Label>
                  <Input id="end_date" type="date" value={customEnd} onChange={(e) => setCustomEnd(e.target.value)} className="mt-1 h-9" />
                </div>
                <Button type="button" variant="outline" className="h-9" onClick={handleApplyCustom} disabled={!customStart || !customEnd}>
                  <CalendarRange className="size-4" aria-hidden="true" />
                  Terapkan
                </Button>
              </div>

              <div className="space-y-2">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500">Tampilan Grafik</p>
                <div className="flex flex-wrap gap-2">
                  <PresetButton active={grouping === "day"} onClick={() => setGrouping("day")}>Per Hari</PresetButton>
                  <PresetButton active={grouping === "week"} onClick={() => setGrouping("week")}>Per Minggu</PresetButton>
                  <PresetButton active={grouping === "month"} onClick={() => setGrouping("month")}>Per Bulan</PresetButton>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Chart + category */}
          <div className="grid gap-4 xl:grid-cols-12">
            <Card className="rounded-xl border-neutral-200 shadow-sm xl:col-span-8">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-neutral-900">
                  Tren Pemasukan, Pengeluaran, dan Laba Bersih
                </CardTitle>
                <p className="text-xs text-neutral-500">Pemasukan dihitung dari pembayaran berstatus Confirmed (cash basis).</p>
              </CardHeader>
              <CardContent className="pt-2">
                {trendQuery.isLoading ? (
                  <LoadingSkeleton preset="chart" />
                ) : trendQuery.isError ? (
                  <ErrorState
                    message={parseApiError(trendQuery.error).message}
                    onRetry={() => trendQuery.refetch()}
                    isRetrying={trendQuery.isFetching}
                  />
                ) : trendData.length === 0 ? (
                  <EmptyState
                    icon={BarChartEmptyIcon}
                    title="Belum ada data arus kas"
                    description="Data grafik akan muncul setelah ada pembayaran terkonfirmasi atau pengeluaran pada periode ini."
                  />
                ) : (
                  <div className="h-72 w-full sm:h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <ComposedChart data={trendData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis dataKey="period" tick={{ fontSize: 11 }} />
                        <YAxis tick={{ fontSize: 11 }} tickFormatter={(v) => formatCompactCurrency(v)} width={72} />
                        <Tooltip content={<ChartTooltip />} />
                        <Legend wrapperStyle={{ fontSize: "12px" }} />
                        <Bar dataKey="sales_income" name="Pemasukan" fill="#10B981" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="total_expenses" name="Pengeluaran" fill="#E11D48" radius={[4, 4, 0, 0]} />
                        <Line type="monotone" dataKey="net_profit" name="Laba Bersih" stroke="#171717" strokeWidth={2.5} dot={{ r: 3 }} activeDot={{ r: 5 }} />
                      </ComposedChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="rounded-xl border-neutral-200 shadow-sm xl:col-span-4">
              <CardHeader className="pb-2">
                <CardTitle className="text-base font-semibold text-neutral-900">Pengeluaran per Kategori</CardTitle>
                <p className="text-xs text-neutral-500">Proporsi biaya terbesar pada periode aktif.</p>
              </CardHeader>
              <CardContent className="pt-2">
                {expenseByCategory.length === 0 ? (
                  <EmptyState
                    icon={TrendingDown}
                    title="Belum ada pengeluaran"
                    description="Catat pengeluaran untuk melihat rincian per kategori."
                  />
                ) : (
                  <ul className="space-y-3">
                    {expenseByCategory.map((item) => {
                      const max = Math.max(...expenseByCategory.map((x) => x.total_amount), 1);
                      const pct = Math.round((item.total_amount / max) * 100);
                      return (
                        <li key={item.category} className="min-w-0">
                          <div className="flex items-center justify-between gap-3 text-sm">
                            <span className="min-w-0 truncate font-medium text-neutral-800">{item.category}</span>
                            <span className="shrink-0 font-mono-num text-xs font-semibold text-neutral-700">
                              {formatRupiah(item.total_amount)}
                            </span>
                          </div>
                          <div className="mt-1.5 flex items-center gap-2">
                            <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-neutral-100">
                              <div className="h-full rounded-full bg-rose-400" style={{ width: `${pct}%` }} />
                            </div>
                            <span className="w-8 shrink-0 text-right text-[11px] text-neutral-500">{item.count}x</span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      )}

      {/* Expenses list (always show section; it has its own states) */}
      <Card className="rounded-xl border-neutral-200 shadow-sm">
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <CardTitle className="text-base font-semibold text-neutral-900">Buku Catatan Pengeluaran</CardTitle>
            <p className="text-xs text-neutral-500">Kelola transaksi pengeluaran usaha (khusus superadmin).</p>
          </div>
          <Button type="button" size="sm" onClick={openCreateExpense} className="w-full sm:w-auto">
            <Plus className="size-4" aria-hidden="true" />
            Catat Pengeluaran
          </Button>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 md:grid-cols-4">
            <Input
              placeholder="Cari deskripsi/catatan..."
              value={expenseSearch}
              onChange={(e) => {
                setExpenseSearch(e.target.value);
                setExpensePage(1);
              }}
              className="md:col-span-2"
            />
            <select
              value={expenseCategory}
              onChange={(e) => { setExpenseCategory(e.target.value); setExpensePage(1); }}
              className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200"
            >
              <option value="all">Semua Kategori</option>
              {EXPENSE_CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select
              value={expenseMethod}
              onChange={(e) => { setExpenseMethod(e.target.value); setExpensePage(1); }}
              className="flex h-9 w-full rounded-md border border-slate-200 bg-white px-3 py-1 text-sm shadow-xs outline-none focus-visible:border-neutral-400 focus-visible:ring-2 focus-visible:ring-neutral-200"
            >
              <option value="all">Semua Metode</option>
              {PAYMENT_METHODS.map((m) => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>

          {expensesQuery.isLoading ? (
            <LoadingSkeleton preset="table" />
          ) : expensesQuery.isError ? (
            <ErrorState
              message={parseApiError(expensesQuery.error).message}
              onRetry={() => expensesQuery.refetch()}
              isRetrying={expensesQuery.isFetching}
            />
          ) : expenses.length === 0 ? (
            <EmptyState
              icon={Wallet}
              title="Belum ada pengeluaran"
              description="Pengeluaran yang dicatat akan muncul di sini dan otomatis memengaruhi saldo serta laba bersih."
              action={
                <Button type="button" onClick={openCreateExpense}>
                  <Plus className="size-4" aria-hidden="true" />
                  Catat Pengeluaran Pertama
                </Button>
              }
            />
          ) : (
            <>
              {/* Desktop table */}
              <div className="hidden overflow-hidden rounded-xl border border-neutral-200 md:block">
                <table className="w-full table-fixed">
                  <thead className="border-b border-neutral-200 bg-neutral-50/80">
                    <tr className="text-left text-[11px] font-semibold uppercase tracking-wider text-neutral-500">
                      <th className="w-[14%] px-3 py-3 font-semibold">Tanggal</th>
                      <th className="w-[16%] px-3 py-3 font-semibold">Kategori</th>
                      <th className="w-[30%] px-3 py-3 font-semibold">Deskripsi</th>
                      <th className="w-[12%] px-3 py-3 font-semibold">Metode</th>
                      <th className="w-[14%] px-3 py-3 text-right font-semibold">Nominal</th>
                      <th className="w-[14%] px-3 py-3 text-right font-semibold">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {expenses.map((row) => (
                      <tr key={row.id} className="hover:bg-neutral-50/70">
                        <td className="px-3 py-3 text-sm text-neutral-700">{formatDate(row.expense_date)}</td>
                        <td className="px-3 py-3">
                          <span className="inline-flex rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">
                            {row.category}
                          </span>
                        </td>
                        <td className="px-3 py-3">
                          <p className="truncate text-sm font-medium text-neutral-900" title={row.description}>{row.description}</p>
                          {row.notes ? <p className="truncate text-xs text-neutral-500" title={row.notes}>{row.notes}</p> : null}
                        </td>
                        <td className="px-3 py-3 text-sm text-neutral-600">{row.payment_method}</td>
                        <td className="px-3 py-3 text-right font-mono-num text-sm font-semibold text-rose-700">
                          {formatRupiah(row.amount)}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center justify-end gap-1">
                            <Button type="button" variant="ghost" size="icon" className="size-8" onClick={() => openEditExpense(row)} aria-label={`Edit ${row.description}`}>
                              <Pencil className="size-4" aria-hidden="true" />
                            </Button>
                            <Button type="button" variant="ghost" size="icon" className="size-8 text-rose-600 hover:bg-rose-50 hover:text-rose-700" onClick={() => setDeleteTarget(row)} aria-label={`Hapus ${row.description}`}>
                              <Trash2 className="size-4" aria-hidden="true" />
                            </Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile cards */}
              <div className="space-y-3 md:hidden">
                {expenses.map((row) => (
                  <article key={row.id} className="rounded-xl border border-neutral-200 bg-white p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-neutral-500">{formatDate(row.expense_date)}</p>
                        <p className="mt-1 truncate text-sm font-semibold text-neutral-900" title={row.description}>{row.description}</p>
                        <div className="mt-2 flex flex-wrap items-center gap-2">
                          <span className="inline-flex rounded-full bg-neutral-100 px-2 py-0.5 text-[11px] font-medium text-neutral-700">{row.category}</span>
                          <span className="text-[11px] text-neutral-500">{row.payment_method}</span>
                        </div>
                      </div>
                      <p className="shrink-0 font-mono-num text-sm font-semibold text-rose-700">{formatRupiah(row.amount)}</p>
                    </div>
                    {row.notes ? <p className="mt-2 text-xs leading-relaxed text-neutral-500">{row.notes}</p> : null}
                    <div className="mt-3 flex items-center justify-end gap-2 border-t border-neutral-100 pt-3">
                      <Button type="button" variant="outline" size="sm" onClick={() => openEditExpense(row)}>
                        <Pencil className="size-3.5" aria-hidden="true" /> Edit
                      </Button>
                      <Button type="button" variant="outline" size="sm" className="border-rose-200 text-rose-700 hover:bg-rose-50" onClick={() => setDeleteTarget(row)}>
                        <Trash2 className="size-3.5" aria-hidden="true" /> Hapus
                      </Button>
                    </div>
                  </article>
                ))}
              </div>

              {/* Pagination */}
              <div className="flex flex-col gap-3 border-t border-neutral-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-neutral-500">
                  Menampilkan {expenses.length} dari {expenseMeta.total} pengeluaran
                </p>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={expensePage <= 1 || expensesQuery.isFetching}
                    onClick={() => setExpensePage((p) => Math.max(1, p - 1))}
                  >
                    Sebelumnya
                  </Button>
                  <span className="text-xs text-neutral-600">
                    Halaman {expenseMeta.page} / {expenseMeta.total_pages}
                  </span>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={expensePage >= expenseMeta.total_pages || expensesQuery.isFetching}
                    onClick={() => setExpensePage((p) => p + 1)}
                  >
                    Berikutnya
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      <OpeningBalanceModal
        open={openingOpen}
        onOpenChange={setOpeningOpen}
        initialValue={openingQuery.data}
      />

      <ExpenseFormModal
        open={expenseModalOpen}
        onOpenChange={(open) => {
          setExpenseModalOpen(open);
          if (!open) setEditingExpense(null);
        }}
        expense={editingExpense}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !deleteExpense.isPending) setDeleteTarget(null);
        }}
        title="Hapus pengeluaran?"
        description={
          deleteTarget
            ? `Pengeluaran "${deleteTarget.description}" sebesar ${formatRupiah(deleteTarget.amount)} akan dihapus (soft delete). Saldo dan laba bersih akan diperbarui otomatis.`
            : undefined
        }
        confirmText="Hapus"
        cancelText="Batal"
        variant="destructive"
        isLoading={deleteExpense.isPending}
        onConfirm={handleDelete}
      />
    </div>
  );
}

function BarChartEmptyIcon(props) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
      <path d="M4 20h16" />
      <path d="M7 16V9" />
      <path d="M12 16V5" />
      <path d="M17 16v-7" />
    </svg>
  );
}

export default FinancePage;
