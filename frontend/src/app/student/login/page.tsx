import { redirect } from "next/navigation";

// Backward-compatible route: authentication is handled only by /login.
export default function LegacyLoginRedirect() {
  redirect("/login");
}
