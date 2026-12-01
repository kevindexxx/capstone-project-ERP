import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function InvoicesPage() {
  return (
    <>
      <PageHeader
        title="Invoices"
        description="Kelola dan cetak invoice pesanan."
      />
      <Card>
        <CardHeader>
          <CardTitle>Daftar Invoice</CardTitle>
          <CardDescription>
            Tabel invoice akan ditampilkan setelah integrasi API selesai.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Belum ada data invoice untuk ditampilkan.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default InvoicesPage;
