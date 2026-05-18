import { createFileRoute, Link, Outlet, useNavigate, useRouterState } from "@tanstack/react-router";
import { useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { LayoutDashboard, Users, UserCog, BarChart3, LogOut, Vote, Loader2 } from "lucide-react";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Admin — VoteX" }] }),
  component: AdminLayout,
});

const items = [
  { to: "/admin" as const, label: "Overview", icon: LayoutDashboard },
  { to: "/admin/candidates" as const, label: "Candidates", icon: UserCog },
  { to: "/admin/users" as const, label: "Voters", icon: Users },
  { to: "/admin/results" as const, label: "Results", icon: BarChart3 },
];

function AdminLayout() {
  const { user, role, loading, signOut } = useAuth();
  const navigate = useNavigate();
  const path = useRouterState({ select: (s) => s.location.pathname });

  useEffect(() => {
    if (loading) return;
    if (!user) navigate({ to: "/admin/login" });
    else if (role && role !== "admin") navigate({ to: "/" });
  }, [user, role, loading, navigate]);

  if (loading || !user || role !== "admin") {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  return (
    <div className="min-h-screen flex bg-background">
      <aside className="hidden md:flex w-64 flex-col bg-sidebar text-sidebar-foreground border-r border-sidebar-border">
        <Link to="/" className="flex items-center gap-2 px-6 h-16 border-b border-sidebar-border">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-sidebar-primary">
            <Vote className="h-5 w-5 text-sidebar-primary-foreground" />
          </div>
          <div>
            <div className="font-display text-lg font-bold leading-none">VoteX</div>
            <div className="text-[10px] uppercase tracking-widest text-sidebar-foreground/60">Admin Panel</div>
          </div>
        </Link>
        <nav className="flex-1 p-3 space-y-1">
          {items.map((it) => {
            const active = it.to === "/admin" ? path === "/admin" : path.startsWith(it.to);
            return (
              <Link
                key={it.to}
                to={it.to}
                className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-elegant"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                }`}
              >
                <it.icon className="h-4 w-4" />
                {it.label}
              </Link>
            );
          })}
        </nav>
        <div className="p-3 border-t border-sidebar-border">
          <Button onClick={signOut} variant="ghost" className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground">
            <LogOut className="mr-2 h-4 w-4" /> Logout
          </Button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile top bar */}
        <header className="md:hidden border-b border-border bg-card sticky top-0 z-30">
          <div className="flex items-center justify-between h-14 px-4">
            <span className="font-display font-bold">VoteX Admin</span>
            <Button onClick={signOut} size="sm" variant="ghost"><LogOut className="h-4 w-4" /></Button>
          </div>
          <nav className="flex overflow-x-auto px-2 pb-2 gap-1">
            {items.map((it) => {
              const active = it.to === "/admin" ? path === "/admin" : path.startsWith(it.to);
              return (
                <Link key={it.to} to={it.to} className={`shrink-0 rounded-md px-3 py-1.5 text-xs font-medium ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {it.label}
                </Link>
              );
            })}
          </nav>
        </header>
        <main className="flex-1 p-6 md:p-10 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
