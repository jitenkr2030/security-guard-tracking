import { redirect } from "next/navigation";

/**
 * Root page redirects to the dashboard overview.
 */
export default function HomePage() {
  redirect("/overview");
}
