import Link from "next/link";
import { requireUser, profile } from "@/lib/auth";
import { ThemeToggle } from "@/components/site-header";

export default async function Layout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const userProfile = await profile(user.id);
  const accountLabel = String(user.user_metadata?.if_username || userProfile?.ifc_username || "Infinite Flight account");
  return (
    <div className="wrap">
      <header className="dashboard-header">
        <Link className="wordmark" href="/" aria-label="NEX home">
          <span className="brand-glyph"><img src="/images/nex-square.png" alt=""/></span>
          <span>NEX</span><small>/ DEVELOPER</small>
        </Link>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <span className="muted">{accountLabel}</span>
          <ThemeToggle/>
        </div>
      </header>
      <div className="dash">
        <aside className="side" aria-label="Developer dashboard">
          <Link href="/dashboard">Overview</Link><Link href="/dashboard/clients">Applications</Link>
          <Link href="/dashboard/access">API access</Link><Link href="/dashboard/keys">Credentials</Link>
          <Link href="/dashboard/logs">Request logs</Link><Link href="/dashboard/webhooks">Webhooks</Link>
          <Link href="/dashboard/billing">Billing &amp; usage</Link><Link href="/dashboard/team">Team</Link>
          <Link href="/dashboard/settings">Settings</Link><Link href="/dashboard/profile">Profile</Link>
          {userProfile?.is_admin && <><Link href="/admin">Admin</Link><Link href="/admin/events">Events</Link><Link href="/admin/schedule">ATC schedule</Link></>}
        </aside>
        <main>{children}</main>
      </div>
      <footer className="dashboard-footer">© VEYRO · NEX API · nex.veyro-group.com/v1</footer>
    </div>
  );
}
