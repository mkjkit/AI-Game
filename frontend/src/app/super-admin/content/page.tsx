import ProtectedRoute from "@/components/auth/ProtectedRoute";
import LearningContentManager from "@/components/super-admin/LearningContentManager";

export default function SuperAdminContentPage() {
  return (
    <ProtectedRoute allowedRoles={["SUPER_ADMIN"]} loginPath="/super-admin/login">
      <LearningContentManager />
    </ProtectedRoute>
  );
}
