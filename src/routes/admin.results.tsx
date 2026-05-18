import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis, Cell } from "recharts";
import { Loader2, Trophy } from "lucide-react";

export const Route = createFileRoute("/admin/results")({
  component: ResultsAdmin,
});

interface Row { id: string; name: string; party: string; symbol: string; vote_count: number }

const COLORS = ["oklch(0.55 0.21 275)", "oklch(0.62 0.16 160)", "oklch(0.65 0.18 220)", "oklch(0.70 0.18 50)", "oklch(0.60 0.20 320)"];

function ResultsAdmin() {
  const [rows, setRows] = useState<Row[]>([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    const { data } = await supabase.from("candidates").select("id, name, party, symbol, vote_count").order("vote_count", { ascending: false });
    setRows(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    load();
    // realtime updates on new votes
    const ch = supabase
      .channel("votes-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "candidates" }, () => load())
      .on("postgres_changes", { event: "*", schema: "public", table: "votes" }, () => load())
      .subscribe();
    return () => { supabase.removeChannel(ch); };
  }, []);

  const total = rows.reduce((s, r) => s + r.vote_count, 0);
  const leader = rows[0];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-bold">Live results</h1>
        <p className="text-muted-foreground mt-1">{total} total vote{total === 1 ? "" : "s"} · updates in real-time</p>
      </header>

      {loading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : (
        <>
          {leader && total > 0 && (
            <Card className="border-border shadow-elegant overflow-hidden">
              <div className="bg-gradient-primary p-6 flex items-center gap-5 text-primary-foreground">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 backdrop-blur text-4xl">{leader.symbol}</div>
                <div className="flex-1">
                  <div className="text-xs uppercase tracking-widest opacity-80 flex items-center gap-1.5"><Trophy className="h-3.5 w-3.5" /> Currently leading</div>
                  <div className="text-2xl font-bold">{leader.name}</div>
                  <div className="text-sm opacity-90">{leader.party} · {leader.vote_count} vote{leader.vote_count === 1 ? "" : "s"} ({total ? Math.round((leader.vote_count / total) * 100) : 0}%)</div>
                </div>
              </div>
            </Card>
          )}

          <Card className="border-border shadow-card">
            <CardContent className="p-6">
              <h2 className="font-semibold mb-4">Vote distribution</h2>
              <div className="h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={rows} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.91 0.012 260)" />
                    <XAxis dataKey="name" stroke="oklch(0.50 0.04 260)" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="oklch(0.50 0.04 260)" fontSize={12} />
                    <Tooltip cursor={{ fill: "oklch(0.96 0.01 260)" }} contentStyle={{ borderRadius: 8, border: "1px solid oklch(0.91 0.012 260)" }} />
                    <Bar dataKey="vote_count" radius={[8, 8, 0, 0]}>
                      {rows.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border shadow-card">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border bg-muted/40 text-left">
                      <th className="px-4 py-3 font-medium">#</th>
                      <th className="px-4 py-3 font-medium">Candidate</th>
                      <th className="px-4 py-3 font-medium">Party</th>
                      <th className="px-4 py-3 font-medium text-right">Votes</th>
                      <th className="px-4 py-3 font-medium text-right">Share</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r, i) => (
                      <tr key={r.id} className="border-b border-border last:border-0">
                        <td className="px-4 py-3 font-mono text-muted-foreground">{i + 1}</td>
                        <td className="px-4 py-3 font-medium"><span className="mr-2">{r.symbol}</span>{r.name}</td>
                        <td className="px-4 py-3 text-muted-foreground">{r.party}</td>
                        <td className="px-4 py-3 text-right font-bold">{r.vote_count}</td>
                        <td className="px-4 py-3 text-right text-muted-foreground">{total ? Math.round((r.vote_count / total) * 100) : 0}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
