import { Search, ShoppingCart, SlidersHorizontal } from "lucide-react";
import { Link } from "react-router-dom";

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

export function OrdersPage() {
  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Daftar Pesanan"
        description="Pantau dan kelola seluruh pesanan masuk Sevenluck Apparel"
        action={
          <Button
            asChild
            className="w-full bg-indigo-600 text-white shadow-xs hover:bg-indigo-700 sm:w-auto"
          >
            <Link to="/orders/new">+ Pesanan Baru</Link>
          </Button>
        }
      />

      <div className="rounded-xl border border-slate-200/80 bg-white p-3 shadow-xs sm:p-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative min-w-0 flex-1">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <Input
              type="search"
              aria-label="Cari pesanan"
              placeholder="Cari nomor pesanan atau pelanggan..."
              className="pl-9"
            />
          </div>

          <div className="relative w-full sm:w-44">
            <SlidersHorizontal
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <select
              aria-label="Filter status pesanan"
              defaultValue="Semua status"
              className="h-9 w-full appearance-none rounded-md border border-slate-200 bg-white pl-9 pr-3 text-sm text-slate-600 shadow-xs outline-none transition-colors focus-visible:border-indigo-300 focus-visible:ring-2 focus-visible:ring-indigo-100"
            >
              <option>Semua status</option>
              <option>Baru</option>
              <option>Diproses</option>
              <option>Selesai</option>
            </select>
          </div>
        </div>
      </div>

      <Card className="border-slate-200/80 bg-white shadow-xs">
        <CardHeader className="border-b border-slate-200/80 px-5 py-4 sm:px-6">
          <CardTitle className="text-base text-slate-900">
            Pesanan Masuk
          </CardTitle>
          <CardDescription className="text-slate-500">
            Data akan tersedia setelah pesanan pertama dibuat.
          </CardDescription>
        </CardHeader>
        <CardContent className="p-0">
          <EmptyState
            icon={ShoppingCart}
            title="Belum ada pesanan"
            description="Pesanan yang masuk akan tampil di sini. Mulai dengan membuat pesanan baru."
            className="rounded-none border-0 bg-transparent px-6 py-12 shadow-none"
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default OrdersPage;
