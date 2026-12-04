import ProtectedRoute from "@/components/auth/ProtectedRoute";
import PythonLearningWorkspace from "@/components/student/PythonLearningWorkspace";

export default function PythonLearningPage() {
  return (
    <ProtectedRoute allowedRoles={["STUDENT"]} loginPath="/student/login">
      <PythonLearningWorkspace />
    </ProtectedRoute>
  );
}
