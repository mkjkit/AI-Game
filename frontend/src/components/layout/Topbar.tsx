
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, UserCircle, ChevronDown, LogOut } from "lucide-react";
import api from "@/services/api";

interface TopbarProps {
  username?: string;
  variant?: "default" | "dashboard";
}

export default function Topbar({ username: initialUsername, variant = "default" }: TopbarProps) {
  const modern = variant === "dashboard";
  const router = useRouter();

  const [username, setUsername] = useState(initialUsername || "School Admin");
  const [role, setRole] = useState("School Admin");
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function loadUser() {
      try {
        const response = await api.get("/auth/me/");

        if (active) {
          if (response.data.username) {
            setUsername(response.data.username);
          }

          if (response.data.role) {
            setRole(response.data.role.replaceAll("_", " "));
          }
        }
      } catch (error) {
        console.error("Unable to load user information:", error);
      }
    }

    loadUser();

    return () => {
      active = false;
    };
  }, []);

  function handleLogout() {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("refresh_token");

    setDropdownOpen(false);
    router.replace("/school-admin/login");
  }

  return (
    <header className={modern ? "sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-7" : "flex h-20 items-center justify-between border-b bg-white px-8"}>
      <div>
        <h2 className={modern ? "text-sm font-semibold text-slate-900 sm:text-base" : "text-lg font-semibold text-slate-800"}>
          School Administration
        </h2>
        <p className={modern ? "hidden text-xs text-slate-500 sm:block" : "text-xs text-slate-500"}>
          Manage your school's academic operations
        </p>
      </div>

      <div className={modern ? "flex items-center gap-2 sm:gap-4" : "flex items-center gap-5"}>
        <button
          type="button"
          aria-label="Notifications"
          className={modern ? "rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-blue-700" : "text-slate-500 hover:text-blue-600"}
        >
          <Bell size={21} />
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={() => setDropdownOpen((previous) => !previous)}
            className={modern ? "flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-slate-50 sm:gap-3" : "flex items-center gap-3 rounded-lg px-3 py-2 hover:bg-slate-50"}
            aria-expanded={dropdownOpen}
            aria-label="Open profile menu"
          >
            {modern ? <span className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 text-blue-800"><UserCircle size={19} /></span> : <UserCircle size={36} className="text-blue-600" />}

            <div className="text-left">
              <p className={modern ? "hidden max-w-36 truncate text-xs font-medium text-slate-700 sm:block" : "text-sm font-semibold text-slate-800"}>
                {username}
              </p>
              <p className={modern ? "hidden text-[11px] text-slate-500 sm:block" : "text-xs text-slate-500"}>{role}</p>
            </div>

            <ChevronDown
              size={16}
              className={`${modern ? "hidden sm:block" : ""} text-slate-500 transition-transform ${
                dropdownOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {dropdownOpen && (
            <div className="absolute right-0 z-50 mt-2 w-56 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-lg">
              <div className="border-b px-4 py-3">
                <p className="text-sm font-semibold text-slate-800">
                  {username}
                </p>
                <p className="mt-1 text-xs text-slate-500">{role}</p>
              </div>

              <button
                type="button"
                onClick={handleLogout}
                className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
              >
                <LogOut size={18} />
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
