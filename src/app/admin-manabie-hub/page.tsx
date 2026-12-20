import { AdminShell } from "@/components/admin/AdminShell";
import AdminDashboardPage from "@/app/admin/page";

export default function AdminManabieHubPage() {
  return (
    <AdminShell allowLoginForm>
      <AdminDashboardPage />
    </AdminShell>
  );
}
