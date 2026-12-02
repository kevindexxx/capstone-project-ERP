import { ArrowLeft, MessageSquare, Sparkles } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { OrderForm } from "@/components/forms/OrderForm";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useCreateOrder } from "@/hooks/useOrders";
import { parseApiError } from "@/utils/errorHandler";

/**
 * Slot integrasi "Panel Ekstraksi AI WhatsApp" untuk Fase 4.
 * Sengaja belum fungsional: hanya menandai lokasi panel di atas form.
 */
function AiExtractionSlot() {
  return (
    <section
      aria-label="Panel ekstraksi AI WhatsApp (belum tersedia)"
      className="relative overflow-hidden rounded-xl border border-dashed border-slate-300 bg-slate-50/60 px-4 py-4 sm:px-5"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex min-w-0 items-start gap-3">
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-indigo-600 shadow-xs">
            <MessageSquare className="size-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-semibold tracking-tight text-slate-800">
                Ekstraksi Pesanan dari WhatsApp
              </h2>
              <span className="inline-flex items-center gap-1 rounded-full border border-indigo-100 bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-indigo-700">
                <Sparkles className="size-3" aria-hidden="true" />
                Fase 4
              </span>
            </div>
            <p className="mt-1 max-w-2xl text-xs leading-relaxed text-slate-500">
              Nanti Anda dapat menempel percakapan WhatsApp dan membiarkan AI
              mengisi formulir ini secara otomatis. Untuk saat ini, isi pesanan
              secara manual.
            </p>
          </div>
        </div>

        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled
          className="h-8 shrink-0 border-slate-200 bg-white text-slate-400"
        >
          Segera hadir
        </Button>
      </div>
    </section>
  );
}

export function CreateOrderPage() {
  const navigate = useNavigate();
  const createMutation = useCreateOrder();
  const [serverErrors, setServerErrors] = useState(null);

  const handleSubmit = async (payload) => {
    setServerErrors(null);

    try {
      const result = await createMutation.mutateAsync(payload);
      const createdOrder = result?.data;

      navigate(
        createdOrder?.id ? `/orders/${createdOrder.id}` : "/orders",
        { replace: true },
      );
    } catch (error) {
      setServerErrors(parseApiError(error).fieldErrors);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Pesanan Baru"
        description="Catat pesanan pelanggan secara lengkap agar alur produksi dan pembayaran tetap rapi."
        action={
          <Button
            asChild
            variant="outline"
            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
          >
            <Link to="/orders">
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke Orders
            </Link>
          </Button>
        }
      />

      <AiExtractionSlot />

      <OrderForm
        mode="create"
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending}
        serverErrors={serverErrors}
        onCancel={() => navigate("/orders")}
      />
    </div>
  );
}

export default CreateOrderPage;
