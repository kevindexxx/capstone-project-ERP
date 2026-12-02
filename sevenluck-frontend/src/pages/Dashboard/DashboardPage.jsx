import {
  Activity,
  Clock3,
  CreditCard,
  ShoppingCart,
} from "lucide-react";

import { EmptyState } from "@/components/shared/EmptyState";
import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const STATS = [
  {
    label: "Pesanan Baru",
    hint: "Menunggu diproses",
    icon: ShoppingCart,
    iconClassName: "bg-indigo-50 text-indigo-600",
  },
  {
    label: "Pembayaran Pending",
    hint: "Perlu dikonfirmasi",
    icon: CreditCard,
    iconClassName: "bg-amber-50 text-amber-600",
  },
  {
    label: "Mendekati Deadline",
    hint: "Perlu perhatian",
    icon: Clock3,
    iconClassName: "bg-rose-50 text-rose-600",
  },
];

export function DashboardPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Dashboard"
        description="Ringkasan operasional Sevenluck Apparel."
      />

      <div className="grid w-full grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {STATS.map(({ label, hint, icon: Icon, iconClassName }) => (
          <Card
            key={label}
            className="border-slate-200/80 bg-white shadow-xs"
          >
            <CardContent className="flex items-start justify-between gap-4 p-5">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-slate-500">
                  {label}
                </p>
                <p className="font-mono-num mt-2 text-2xl font-semibold tracking-tight text-slate-900">
                  —
                </p>
                <p className="mt-1 truncate text-xs text-slate-400">{hint}</p>
              </div>
              <span
                className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${iconClassName}`}
              >
                <Icon className="size-5" aria-hidden="true" />
              </span>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-slate-200/80 bg-white shadow-xs">
        <CardHeader className="border-b border-slate-200/80 px-5 py-4 sm:px-6">
          <CardTitle className="text-base text-slate-900">
            Aktivitas Terbaru
          </CardTitle>
          <CardDescription className="text-slate-500">
            Ringkasan aktivitas operasional akan tampil di sini.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <EmptyState
            icon={Activity}
            title="Belum ada aktivitas"
            description="Aktivitas pesanan dan pembayaran akan muncul setelah data tersedia."
            className="rounded-none border-0 bg-transparent px-6 py-12 shadow-none"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default DashboardPage;
