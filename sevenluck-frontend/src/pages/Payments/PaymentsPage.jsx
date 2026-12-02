import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function PaymentsPage() {
  return (
    <>
      <PageHeader
        title="Payments"
        description="Pantau transaksi dan pembayaran pesanan."
      />
      <Card>
        <CardHeader>
          <CardTitle>Daftar Pembayaran</CardTitle>
          <CardDescription>
            Tabel transaksi akan ditampilkan setelah integrasi API selesai.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Belum ada data pembayaran untuk ditampilkan.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default PaymentsPage;
