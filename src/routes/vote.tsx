import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Vote, CheckCircle2, LogOut, Loader2, AlertTriangle } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/vote")({
  head: () => ({ meta: [{ title: "Cast your vote — VoteX" }] }),
  component: VotePage,
});

interface Candidate {
  id: string;
  name: string;
  party: string;
  symbol: string;
}

function VotePage() {
  const navigate = useNavigate();
  const { user, loading, otpVerified, signOut } = useAuth();
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [hasVoted, setHasVoted] = useState(false);
  const [electionOpen, setElectionOpen] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [submitting, setSubmitting] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
    if (!loading && user && !otpVerified) navigate({ to: "/verify-otp" });
  }, [user, loading, otpVerified, navigate]);

  useEffect(() => {
    if (!user) return;
    (async () => {
      const [{ data: cands }, { data: profile }, { data: state }] = await Promise.all([
        supabase.from("candidates").select("id, name, party, symbol").order("created_at"),
        supabase.from("profiles").select("has_voted").eq("id", user.id).maybeSingle(),
        supabase.from("election_state").select("is_open").eq("id", 1).maybeSingle(),
      ]);
      setCandidates(cands ?? []);
      setHasVoted(profile?.has_voted ?? false);
      setElectionOpen(state?.is_open ?? false);
      setLoadingData(false);
    })();
  }, [user]);

  const castVote = async (candidateId: string) => {
    if (!user) return;
    setSubmitting(candidateId);
    const { error } = await supabase.from("votes").insert({ user_id: user.id, candidate_id: candidateId });
    setSubmitting(null);
    if (error) {
      toast.error(error.message.includes("duplicate") ? "You have already voted." : error.message);
      if (error.message.includes("duplicate")) setHasVoted(true);
      return;
    }
    setSuccess(true);
    setHasVoted(true);
    toast.success("Vote recorded — thank you!");
  };

  if (loading || loadingData) {
    return <div className="min-h-screen grid place-items-center"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (success || hasVoted) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-hero px-4 py-10">
        <Card className="w-full max-w-md shadow-elegant border-border/50">
          <CardContent className="pt-10 pb-8 text-center space-y-4">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-gradient-success shadow-elegant">
              <CheckCircle2 className="h-10 w-10 text-success-foreground" />
            </div>
            <h1 className="text-3xl font-bold">Vote recorded</h1>
            <p className="text-muted-foreground">
              Thank you for participating. Your vote has been securely counted.
            </p>
            <div className="flex gap-3 justify-center pt-2">
              <Button asChild variant="outline"><Link to="/">Back to home</Link></Button>
              <Button onClick={signOut} className="bg-gradient-primary"><LogOut className="mr-2 h-4 w-4" />Logout</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur sticky top-0 z-30">
        <div className="container mx-auto flex items-center justify-between px-4 h-16">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary shadow-elegant">
              <Vote className="h-5 w-5 text-primary-foreground" />
            </div>
            <span className="font-display text-xl font-bold">VoteX</span>
          </Link>
          <Button variant="ghost" onClick={signOut}><LogOut className="mr-2 h-4 w-4" />Logout</Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-10 max-w-5xl">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold">Cast your vote</h1>
          <p className="mt-2 text-muted-foreground">Pick one candidate. This action cannot be undone.</p>
        </div>

        {!electionOpen && (
          <div className="mb-6 flex items-start gap-3 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-destructive">
            <AlertTriangle className="h-5 w-5 mt-0.5" />
            <div>
              <p className="font-semibold">Election is currently closed</p>
              <p className="text-sm opacity-90">Voting will resume once the administrator reopens the election.</p>
            </div>
          </div>
        )}

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-2">
          {candidates.map((c) => (
            <Card key={c.id} className="group overflow-hidden border-border hover:border-primary/40 transition-all hover:shadow-elegant">
              <CardContent className="p-6 flex items-center gap-5">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-gradient-primary text-4xl shadow-elegant">
                  {c.symbol}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl font-bold truncate">{c.name}</h3>
                  <p className="text-sm text-muted-foreground">{c.party}</p>
                  <Button
                    onClick={() => castVote(c.id)}
                    disabled={!electionOpen || !!submitting}
                    className="mt-3 bg-gradient-primary shadow-card group-hover:shadow-elegant"
                  >
                    {submitting === c.id ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Vote className="mr-2 h-4 w-4" />}
                    Vote
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {candidates.length === 0 && (
          <p className="text-center text-muted-foreground py-12">No candidates available yet.</p>
        )}
      </main>
    </div>
  );
}
