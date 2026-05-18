import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { Button } from "@/components/ui/button";
import { ShieldCheck, Lock, BarChart3, Smartphone, ArrowRight, KeyRound } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "VoteX — Secure Online Voting with OTP" },
      { name: "description", content: "Cast your vote with confidence. VoteX combines OTP verification, encrypted sessions, and live results." },
    ],
  }),
  component: Home,
});

function Home() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-hero">
        <div className="container mx-auto px-4 py-24 md:py-32">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-xs font-medium text-primary">
              <ShieldCheck className="h-3.5 w-3.5" />
              OTP-verified · Encrypted · One person, one vote
            </div>
            <h1 className="mt-6 text-5xl md:text-7xl font-bold tracking-tight">
              Democracy, <span className="text-gradient">delivered securely.</span>
            </h1>
            <p className="mt-6 text-lg text-muted-foreground md:text-xl">
              VoteX is a modern online voting platform with two-step OTP verification,
              live results, and a powerful admin dashboard — built for trust.
            </p>
            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button asChild size="lg" className="bg-gradient-primary shadow-elegant hover:opacity-90 h-12 px-8">
                <Link to="/register">
                  Register to Vote <ArrowRight className="ml-2 h-4 w-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="outline" className="h-12 px-8">
                <Link to="/login">I already have an account</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border">
        <div className="container mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-8 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4" />
            <span>© {new Date().getFullYear()} VoteX. Every voice counts.</span>
          </div>
          <div className="flex gap-6">
            <Link to="/login" className="hover:text-foreground">Login</Link>
            <Link to="/admin/login" className="hover:text-foreground">Admin</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
