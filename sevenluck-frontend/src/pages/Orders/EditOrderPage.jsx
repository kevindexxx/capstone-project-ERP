import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";

import { OrderForm } from "@/components/forms/OrderForm";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useOrderDetail, useUpdateOrder } from "@/hooks/useOrders";
import { parseApiError } from "@/utils/errorHandler";

export function EditOrderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const orderQuery = useOrderDetail(id);
  const updateMutation = useUpdateOrder();
  const [serverErrors, setServerErrors] = useState(null);

  const order = orderQuery.data?.data;

  const handleSubmit = async (payload) => {
    setServerErrors(null);

    try {
      await updateMutation.mutateAsync({ id, payload });
      navigate(`/orders/${id}`, { replace: true });
    } catch (error) {
      setServerErrors(parseApiError(error).fieldErrors);
    }
  };

  return (
    <div className="w-full space-y-6">
      <PageHeader
        title="Edit Pesanan"
        description={
          order?.order_code
            ? `Perbarui informasi pesanan ${order.order_code}.`
            : "Perbarui informasi pesanan yang sudah tercatat."
        }
        action={
          <Button
            asChild
            variant="outline"
            className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
          >
            <Link to={`/orders/${id}`}>
              <ArrowLeft className="size-4" aria-hidden="true" />
              Kembali ke Detail
            </Link>
          </Button>
        }
      />

      {orderQuery.isLoading ? (
        <LoadingSkeleton preset="detail" />
      ) : orderQuery.isError ? (
        <ErrorState
          title="Gagal memuat pesanan"
          message={parseApiError(orderQuery.error).message}
          onRetry={() => orderQuery.refetch()}
          isRetrying={orderQuery.isFetching}
        />
      ) : !order ? (
        <ErrorState
          title="Pesanan tidak ditemukan"
          message="Data pesanan tidak tersedia atau sudah dinonaktifkan."
          onRetry={() => orderQuery.refetch()}
          isRetrying={orderQuery.isFetching}
        />
      ) : (
        <OrderForm
          mode="edit"
          defaultValues={order}
          onSubmit={handleSubmit}
          isSubmitting={updateMutation.isPending}
          serverErrors={serverErrors}
          onCancel={() => navigate(`/orders/${id}`)}
        />
      )}
    </div>
  );
}

export default EditOrderPage;
