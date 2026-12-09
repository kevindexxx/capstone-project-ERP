import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ClipboardList, FileX2, Printer } from "lucide-react";

import { InvoiceDocument } from "@/components/invoices/InvoiceDocument";
import { EmptyState } from "@/components/shared/EmptyState";
import { ErrorState } from "@/components/shared/ErrorState";
import { LoadingSkeleton } from "@/components/shared/LoadingSkeleton";
import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import { useOrderInvoice } from "@/hooks/useInvoice";
import { parseApiError } from "@/utils/errorHandler";

export function InvoicePreviewPage() {
  const { orderId } = useParams();
  const invoiceQuery = useOrderInvoice(orderId);
  const invoice = invoiceQuery.data?.data ?? null;
  const error = invoiceQuery.isError ? parseApiError(invoiceQuery.error) : null;

  const invoiceNumber = invoice?.invoice_number ?? "";
  const customerName =
    invoice?.customer?.name?.trim?.() ||
    invoice?.customer_name?.trim?.() ||
    "Pelanggan";

  // Nama file "Save as PDF" mengikuti judul dokumen: INV-... - Nama Pelanggan.
  useEffect(() => {
    if (!invoice) return undefined;

    const previousTitle = document.title;
    const nextTitle = [invoiceNumber, customerName].filter(Boolean).join(" - ");
    if (nextTitle) document.title = nextTitle;

    return () => {
      document.title = previousTitle;
    };
  }, [invoice, invoiceNumber, customerName]);

  const handlePrint = () => {
    if (!invoice) return;
    window.print();
  };

  const description = invoice
    ? `Pratinjau ${invoiceNumber || "invoice"} untuk pesanan ${
        invoice.order_code || "—"
      }.`
    : `Invoice untuk pesanan ${orderId ?? "—"}.`;

  return (
    <div className="w-full space-y-5 print:space-y-0">
      <div className="print:hidden">
        <PageHeader
          title="Pratinjau Invoice"
          description={description}
          action={
            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row sm:flex-wrap sm:justify-end">
              <Button
                asChild
                variant="outline"
                className="w-full border-slate-200 bg-white text-slate-700 hover:bg-slate-50 sm:w-auto"
              >
                <Link to="/invoices">
                  <ArrowLeft aria-hidden="true" />
                  Kembali ke Daftar Invoice
                </Link>
              </Button>
              {orderId && (
                <Button
                  asChild
                  variant="ghost"
                  className="w-full text-slate-600 hover:bg-slate-100 hover:text-slate-900 sm:w-auto"
                >
                  <Link to={`/orders/${orderId}`}>
                    <ClipboardList aria-hidden="true" />
                    Lihat Detail Pesanan
                  </Link>
                </Button>
              )}
              <Button
                type="button"
                onClick={handlePrint}
                disabled={!invoice}
                className="w-full bg-neutral-950 text-white shadow-xs hover:bg-neutral-800 sm:w-auto"
              >
                <Printer aria-hidden="true" />
                Cetak / Simpan PDF
              </Button>
            </div>
          }
        />
      </div>

      {invoiceQuery.isLoading ? (
        <LoadingSkeleton preset="detail" />
      ) : invoiceQuery.isError ? (
        invoiceQuery.isNotFound ? (
          <EmptyState
            icon={FileX2}
            title="Invoice tidak ditemukan"
            description="Pastikan pesanan masih tersedia. Invoice hanya dapat dibuat dari pesanan yang masih aktif."
            action={
              <Button asChild variant="outline">
                <Link to="/invoices">
                  <ArrowLeft aria-hidden="true" />
                  Kembali ke Daftar Invoice
                </Link>
              </Button>
            }
          />
        ) : (
          <ErrorState
            message={error?.message}
            onRetry={() => invoiceQuery.refetch()}
            isRetrying={invoiceQuery.isFetching}
          />
        )
      ) : invoice ? (
        <InvoiceDocument invoice={invoice} />
      ) : (
        <EmptyState
          icon={FileX2}
          title="Data invoice tidak tersedia"
          description="Data invoice tidak dapat ditampilkan. Silakan kembali ke daftar invoice dan coba lagi."
          action={
            <Button asChild variant="outline">
              <Link to="/invoices">
                <ArrowLeft aria-hidden="true" />
                Kembali ke Daftar Invoice
              </Link>
            </Button>
          }
        />
      )}
    </div>
  );
}

export default InvoicePreviewPage;
