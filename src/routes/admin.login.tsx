import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ShieldCheck, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/login")({
  head: () => ({ meta: [{ title: "Admin Login — VoteX" }] }),
  component: AdminLogin,
});

function AdminLogin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const ADMIN_EMAIL = "anusha@votex.app";

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    if (email.trim().toLowerCase() !== ADMIN_EMAIL) {
      setLoading(false);
      toast.error("Access denied. Admin login is restricted.");
      return;
    }
    const { data, error } = await supabase.auth.signInWithPassword({ email: ADMIN_EMAIL, password });
    if (error || !data.user) {
      setLoading(false);
      toast.error(error?.message ?? "Login failed");
      return;
    }
    const { data: roles } = await supabase.from("user_roles").select("role").eq("user_id", data.user.id);
    setLoading(false);
    if (!roles?.some((r) => r.role === "admin")) {
      await supabase.auth.signOut();
      toast.error("This account is not an admin.");
      return;
    }
    toast.success("Welcome, Anusha");
    navigate({ to: "/admin" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero px-4 py-10">
      <Card className="w-full max-w-md shadow-elegant border-border/50">
        <CardHeader className="space-y-3 text-center">
          <Link to="/" className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary shadow-elegant">
            <ShieldCheck className="h-6 w-6 text-primary-foreground" />
          </Link>
          <CardTitle className="text-2xl">Admin login</CardTitle>
          <CardDescription>Manage candidates, users, and the election</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            </div>
            <Button type="submit" disabled={loading} className="w-full bg-gradient-primary shadow-elegant h-11">
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Login as admin
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Voter? <Link to="/login" className="text-primary hover:underline">Voter login</Link>
            </p>
            <div className="rounded-lg border border-dashed border-border bg-muted/40 p-3 text-xs text-muted-foreground text-center">
              Restricted access. Admin accounts cannot be created from this page.
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
