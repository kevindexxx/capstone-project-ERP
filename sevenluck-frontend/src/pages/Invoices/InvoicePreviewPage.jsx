import { Link, useParams } from "react-router-dom";

import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function InvoicePreviewPage() {
  const { orderId } = useParams();

  return (
    <>
      <PageHeader
        title="Pratinjau Invoice"
        description={`Invoice untuk pesanan ${orderId ?? "-"}.`}
        action={
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to="/invoices">Kembali ke Invoices</Link>
          </Button>
        }
      />
      <Card className="print:shadow-none">
        <CardHeader>
          <CardTitle>Invoice</CardTitle>
          <CardDescription>
            Konten invoice siap dicetak; navigasi disembunyikan saat print.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            ID Pesanan:{" "}
            <span className="font-medium text-foreground">{orderId}</span>
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default InvoicePreviewPage;
