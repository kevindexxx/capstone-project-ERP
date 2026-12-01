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

export function LoginPage() {
  return (
    <main className="flex min-h-screen w-full max-w-full items-center justify-center overflow-x-hidden bg-muted/40 px-4 py-10 sm:px-6">
      <Card className="w-full max-w-md gap-0 overflow-hidden py-0">
        <CardHeader className="border-b border-border px-5 py-5 sm:px-6">
          <PageHeader
            title="Masuk"
            description="Silakan masuk untuk mengakses Sevenluck ERP."
            className="py-0"
          />
        </CardHeader>
        <CardContent className="space-y-4 px-5 py-6 sm:px-6">
          <div className="space-y-1">
            <CardTitle className="text-base">Halaman Login</CardTitle>
            <CardDescription>
              Placeholder ini akan diganti dengan form autentikasi pada Fase 1.
            </CardDescription>
          </div>
          <Button asChild className="w-full">
            <Link to="/dashboard">Masuk ke Dashboard</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}

export default LoginPage;
