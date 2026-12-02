import { PageHeader } from "@/components/shared/PageHeader";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

export function GuidePage() {
  return (
    <>
      <PageHeader
        title="User Guide"
        description="Panduan penggunaan Sevenluck ERP."
      />
      <Card>
        <CardHeader>
          <CardTitle>Panduan Pengguna</CardTitle>
          <CardDescription>
            Dokumentasi lengkap akan ditambahkan pada fase berikutnya.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            Gunakan menu di sebelah kiri untuk berpindah antar halaman.
          </p>
        </CardContent>
      </Card>
    </>
  );
}

export default GuidePage;
