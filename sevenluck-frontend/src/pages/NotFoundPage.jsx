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

export function NotFoundPage() {
  return (
    <main className="flex min-h-screen w-full max-w-full items-center justify-center overflow-x-hidden bg-muted/40 px-4 py-10 sm:px-6">
      <Card className="w-full max-w-md gap-0 py-0">
        <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
          <PageHeader
            title="Halaman Tidak Ditemukan"
            description="Halaman yang Anda cari tidak tersedia."
            className="py-0"
          />
        </CardHeader>
        <CardContent className="space-y-4 px-5 py-6 sm:px-6">
          <div className="space-y-1">
            <CardTitle className="text-base">404</CardTitle>
            <CardDescription>
              Periksa kembali alamat halaman atau kembali ke dashboard.
            </CardDescription>
          </div>
          <Button asChild className="w-full">
            <Link to="/dashboard">Kembali ke Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default NotFoundPage;
