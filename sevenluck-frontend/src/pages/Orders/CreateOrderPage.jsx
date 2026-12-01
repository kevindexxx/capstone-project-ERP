import { Link } from "react-router-dom";

import { PageHeader } from "@/components/shared/PageHeader";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function CreateOrderPage() {
  return (
    <>
      <PageHeader
        title="Pesanan Baru"
        description="Buat pesanan baru untuk pelanggan."
        action={
          <Button asChild variant="outline" className="w-full sm:w-auto">
            <Link to="/orders">Kembali ke Orders</Link>
          </Button>
        }
      />
      <Card>
        <CardHeader>
          <CardTitle>Form Pesanan</CardTitle>
          <CardDescription>
            Form pembuatan pesanan akan dihubungkan ke API pada fase berikutnya.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Placeholder halaman pembuatan pesanan.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default CreateOrderPage;
