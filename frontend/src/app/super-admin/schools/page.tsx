import ProtectedRoute from "@/components/auth/ProtectedRoute";
import SchoolManagement from "@/components/super-admin/SchoolManagement";

export default function SuperAdminSchoolsPage() {
  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN"]} loginPath="/super-admin/login">
      <SchoolManagement />
    </ProtectedRoute>
  );
}
