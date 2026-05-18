import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Users, UserCog, Vote, Activity, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/")({
  component: AdminOverview,
});

function AdminOverview() {
  const [stats, setStats] = useState({ voters: 0, candidates: 0, votes: 0 });
  const [open, setOpen] = useState(true);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const [{ count: voters }, { count: candidates }, { count: votes }, { data: state }] = await Promise.all([
      supabase.from("profiles").select("*", { count: "exact", head: true }),
      supabase.from("candidates").select("*", { count: "exact", head: true }),
      supabase.from("votes").select("*", { count: "exact", head: true }),
      supabase.from("election_state").select("is_open").eq("id", 1).maybeSingle(),
    ]);
    setStats({ voters: voters ?? 0, candidates: candidates ?? 0, votes: votes ?? 0 });
    setOpen(state?.is_open ?? false);
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const toggle = async (v: boolean) => {
    setOpen(v);
    const { error } = await supabase.from("election_state").update({ is_open: v, updated_at: new Date().toISOString() }).eq("id", 1);
    if (error) {
      toast.error(error.message);
      setOpen(!v);
    } else {
      toast.success(v ? "Election started" : "Election stopped");
    }
  };

  if (loading) return <Loader2 className="h-6 w-6 animate-spin text-primary" />;

  const cards = [
    { label: "Registered voters", value: stats.voters, icon: Users },
    { label: "Candidates", value: stats.candidates, icon: UserCog },
    { label: "Votes cast", value: stats.votes, icon: Vote },
  ];

  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold">Overview</h1>
        <p className="text-muted-foreground mt-1">Live snapshot of the election.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        {cards.map((c) => (
          <Card key={c.label} className="border-border shadow-card">
            <CardContent className="p-6 flex items-center gap-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary shadow-elegant">
                <c.icon className="h-6 w-6 text-primary-foreground" />
              </div>
              <div>
                <div className="text-3xl font-bold font-display">{c.value}</div>
                <div className="text-sm text-muted-foreground">{c.label}</div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="border-border shadow-card">
        <CardContent className="p-6 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${open ? "bg-gradient-success" : "bg-muted"}`}>
              <Activity className={`h-6 w-6 ${open ? "text-success-foreground" : "text-muted-foreground"}`} />
            </div>
            <div>
              <div className="font-semibold text-lg">Election is {open ? "OPEN" : "CLOSED"}</div>
              <div className="text-sm text-muted-foreground">Voters can {open ? "currently cast" : "no longer cast"} their votes.</div>
            </div>
          </div>
          <Switch checked={open} onCheckedChange={toggle} />
        </CardContent>
      </Card>
    </div>
  );
}
