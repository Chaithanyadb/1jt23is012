import { Link } from "@tanstack/react-router";
import { ShieldCheck, Vote } from "lucide-react";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/50 bg-background/80 backdrop-blur-lg">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-primary shadow-elegant">
            <Vote className="h-5 w-5 text-primary-foreground" />
          </div>
          <span className="font-display text-xl font-bold tracking-tight">VoteX</span>
        </Link>
        <nav className="flex items-center gap-2">
          <Link
            to="/login"
            className="hidden sm:inline-flex items-center rounded-md px-4 py-2 text-sm font-medium text-foreground hover:bg-muted transition-colors"
          >
            Login
          </Link>
          <Link
            to="/register"
            className="inline-flex items-center gap-1.5 rounded-md bg-gradient-primary px-4 py-2 text-sm font-semibold text-primary-foreground shadow-elegant hover:opacity-90 transition-opacity"
          >
            <ShieldCheck className="h-4 w-4" />
            Register to Vote
          </Link>
        </nav>
      </div>
    </header>
  );
}
