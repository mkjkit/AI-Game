import ProtectedRoute from "@/components/auth/ProtectedRoute";
import StudentLearningDashboard from "@/components/student/StudentLearningDashboard";

export default function StudentDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["STUDENT"]} loginPath="/student/login">
      <StudentLearningDashboard />
    </ProtectedRoute>
  );
}
