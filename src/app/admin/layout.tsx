import { requireAdmin } from "@/lib/auth";
import { AdminShell } from "@/components/admin/admin-shell";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireAdmin();
  return <AdminShell userName={String(user.user_metadata?.if_username || "NEX administrator")} avatarUrl={typeof user.user_metadata?.if_avatar_url === "string" ? user.user_metadata.if_avatar_url : undefined}>{children}</AdminShell>;
}
