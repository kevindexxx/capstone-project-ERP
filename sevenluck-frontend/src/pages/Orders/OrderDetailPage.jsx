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

export function OrderDetailPage() {
  const { id } = useParams();

  return (
    <>
      <PageHeader
        title="Detail Pesanan"
        description={`Menampilkan detail pesanan ${id ?? "-"}.`}
        action={
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to="/orders">Kembali ke Orders</Link>
          </Button>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>Informasi Pesanan</CardTitle>
          <CardDescription>
            Detail pesanan akan dimuat dari API pada fase berikutnya.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            ID Pesanan: <span className="font-medium text-foreground">{id}</span>
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default OrderDetailPage;
