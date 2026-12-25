import { redirect } from "next/navigation";
import { getCurrentSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await getCurrentSession();
  if (session?.profile?.role === "admin") {
    redirect("/admin");
  }
  redirect("/shop");
}
