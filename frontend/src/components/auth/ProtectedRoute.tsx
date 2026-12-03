
"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import api from "@/services/api";

type Props = {
  children: React.ReactNode;
  allowedRoles: string[];
  loginPath?: string;
};

export default function ProtectedRoute({
  children,
  allowedRoles,
  loginPath = "/school-admin/login",
}: Props) {
  const router = useRouter();
  const pathname = usePathname();

  const [authorized, setAuthorized] = useState(false);
  const [checking, setChecking] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function verifyAccess() {
      const token = sessionStorage.getItem("access_token");

      if (!token) {
        router.replace(`${loginPath}?next=${encodeURIComponent(pathname)}`);
        return;
      }

      try {
        const response = await api.get("/auth/me/");

        if (!active) return;

        if (!allowedRoles.includes(response.data.role)) {
          setError("You are not authorized to access this page.");
          setChecking(false);
          return;
        }

        setAuthorized(true);
        setChecking(false);
      } catch (err: any) {
        if (!active) return;

        const status = err?.response?.status;

        if (status === 401) {
          sessionStorage.removeItem("access_token");
          sessionStorage.removeItem("refresh_token");
          router.replace(loginPath);
          return;
        }

        if (status === 403) {
          setError("Access denied. You do not have permission to view this page.");
        } else {
          setError("Unable to verify your login. Please check the server connection and try again.");
        }

        setChecking(false);
      }
    }

    verifyAccess();

    return () => {
      active = false;
    };
  }, [pathname, router, allowedRoles, loginPath]);

  if (checking) {
    return <div className="p-8 text-slate-600">Checking access...</div>;
  }

  if (error) {
    return (
      <div className="m-8 rounded-lg border border-red-200 bg-red-50 p-5 text-red-700">
        {error}
      </div>
    );
  }

  if (!authorized) return null;

  return <>{children}</>;
}
