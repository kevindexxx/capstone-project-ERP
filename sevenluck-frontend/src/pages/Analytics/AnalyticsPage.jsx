import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function AnalyticsPage() {
  return (
    <>
      <PageHeader
        title="Sales Analytics"
        description="Analitik penjualan Sevenluck ERP."
      />
      <Card>
        <CardHeader>
          <CardTitle>Ringkasan Penjualan</CardTitle>
          <CardDescription>
            Grafik dan metrik akan ditampilkan setelah integrasi API selesai.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Belum ada data analitik untuk ditampilkan.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default AnalyticsPage;
