import { ArrowLeft } from "lucide-react";
import { useCallback, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";

import { OrderForm } from "@/components/forms/OrderForm";
import { WhatsAppExtractPanel } from "@/components/orders/WhatsAppExtractPanel";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useCreateOrder } from "@/hooks/useOrders";
import { parseApiError } from "@/utils/errorHandler";

export function CreateOrderPage() {
  const navigate = useNavigate();
  const createMutation = useCreateOrder();
  const [serverErrors, setServerErrors] = useState(null);
  const [aiDraftData, setAiDraftData] = useState(null);
  const [appliedMissingCount, setAppliedMissingCount] = useState(0);

  const handleApplyDraft = useCallback(
    ({ formValues, aiLogId, missingFields, rawSummary }) => {
      const normalizedMissing = Array.isArray(missingFields)
        ? missingFields
        : [];
      const hasSpecificItemField = normalizedMissing.some((field) =>
        /^items\.\d+\./.test(String(field)),
      );
      const visibleMissingCount = normalizedMissing.filter(
        (field) => !(field === "items" && hasSpecificItemField),
      ).length;

      setServerErrors(null);
      setAiDraftData({
        values: formValues,
        missingFields: normalizedMissing,
        aiLogId: aiLogId ?? null,
        rawSummary: rawSummary ?? "",
        draftKey: `${aiLogId ?? "draft"}-${Date.now()}`,
      });
      setAppliedMissingCount(visibleMissingCount);

      if (visibleMissingCount > 0) {
        toast.success(
          `Draft AI berhasil diisikan. Lengkapi ${visibleMissingCount} kolom yang ditandai sebelum menyimpan.`,
        );
      } else {
        toast.success(
          "Draft AI berhasil diisikan ke formulir. Periksa kembali seluruh data sebelum menyimpan.",
        );
      }
    },
    [],
  );

  const handleResetDraft = useCallback(() => {
    setAiDraftData(null);
    setAppliedMissingCount(0);
    setServerErrors(null);
    toast.info("Draft AI direset. Formulir dikembalikan ke kondisi kosong.");
  }, []);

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

      <WhatsAppExtractPanel
        onApplyDraft={handleApplyDraft}
        onResetDraft={handleResetDraft}
        hasAppliedDraft={Boolean(aiDraftData)}
        appliedMissingCount={appliedMissingCount}
      />

      <OrderForm
        mode="create"
        onSubmit={handleSubmit}
        isSubmitting={createMutation.isPending}
        serverErrors={serverErrors}
        onCancel={() => navigate("/orders")}
        aiDraftData={aiDraftData}
        onClearAiDraft={handleResetDraft}
        onHighlightedCountChange={setAppliedMissingCount}
      />
    </div>
  );
}

export default CreateOrderPage;
