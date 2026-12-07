import { redirect } from "next/navigation";

// All platform roles authenticate through the shared login page.
export default function LegacyLoginRedirect() {
  redirect("/login");
}
