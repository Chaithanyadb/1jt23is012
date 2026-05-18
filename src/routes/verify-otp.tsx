import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Vote, Loader2, RefreshCw, ShieldCheck } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/verify-otp")({
  head: () => ({ meta: [{ title: "Verify OTP — VoteX" }] }),
  component: VerifyOtp,
});

function genOtp() {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

function VerifyOtp() {
  const navigate = useNavigate();
  const { user, loading, setOtpVerified } = useAuth();
  const [otpDisplay, setOtpDisplay] = useState<string | null>(null);
  const [expiresAt, setExpiresAt] = useState<number | null>(null);
  const [now, setNow] = useState(Date.now());
  const [code, setCode] = useState("");
  const [verifying, setVerifying] = useState(false);
  const [generating, setGenerating] = useState(false);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/login" });
  }, [user, loading, navigate]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(t);
  }, []);

  const remaining = useMemo(() => {
    if (!expiresAt) return 0;
    return Math.max(0, Math.ceil((expiresAt - now) / 1000));
  }, [expiresAt, now]);

  const generate = async () => {
    if (!user) return;
    setGenerating(true);
    const otp = genOtp();
    const expiry = new Date(Date.now() + 2 * 60 * 1000).toISOString();
    // Invalidate previous unused OTPs
    await supabase.from("otp_codes").update({ used: true }).eq("user_id", user.id).eq("used", false);
    const { error } = await supabase.from("otp_codes").insert({
      user_id: user.id,
      otp_code: otp,
      expiry_time: expiry,
    });
    setGenerating(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setOtpDisplay(otp);
    setExpiresAt(Date.now() + 2 * 60 * 1000);
    setCode("");
    toast.success("OTP generated. Valid for 2 minutes.");
  };

  useEffect(() => {
    if (user && !otpDisplay) generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  const verify = async () => {
    if (!user) return;
    if (code.length !== 6) {
      toast.error("Enter the 6-digit OTP");
      return;
    }
    setVerifying(true);
    const { data, error } = await supabase
      .from("otp_codes")
      .select("*")
      .eq("user_id", user.id)
      .eq("otp_code", code)
      .eq("used", false)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (error || !data) {
      setVerifying(false);
      toast.error("Invalid OTP");
      return;
    }
    if (new Date(data.expiry_time).getTime() < Date.now()) {
      setVerifying(false);
      toast.error("OTP expired — request a new one");
      return;
    }
    await supabase.from("otp_codes").update({ used: true }).eq("id", data.id);
    setOtpVerified(true);
    setVerifying(false);
    toast.success("Verified! Redirecting to ballot…");
    navigate({ to: "/vote" });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-hero px-4 py-10">
      <Card className="w-full max-w-md shadow-elegant border-border/50">
        <CardHeader className="space-y-3 text-center">
          <Link to="/" className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-primary shadow-elegant">
            <Vote className="h-6 w-6 text-primary-foreground" />
          </Link>
          <CardTitle className="text-2xl">Two-step verification</CardTitle>
          <CardDescription>Enter the 6-digit code below to continue</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {otpDisplay && (
            <div className="rounded-xl border-2 border-dashed border-primary/30 bg-primary/5 p-5 text-center">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">Your OTP code</p>
              <p className="mt-2 font-display text-4xl font-bold tracking-[0.4em] text-gradient">
                {otpDisplay}
              </p>
              <p className={`mt-3 text-sm font-medium ${remaining <= 30 ? "text-destructive" : "text-muted-foreground"}`}>
                {remaining > 0 ? `Expires in ${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, "0")}` : "Expired"}
              </p>
            </div>
          )}

          <div className="flex justify-center">
            <InputOTP maxLength={6} value={code} onChange={setCode}>
              <InputOTPGroup>
                {[0, 1, 2, 3, 4, 5].map((i) => (
                  <InputOTPSlot key={i} index={i} />
                ))}
              </InputOTPGroup>
            </InputOTP>
          </div>

          <Button onClick={verify} disabled={verifying || code.length !== 6 || remaining === 0} className="w-full bg-gradient-primary shadow-elegant h-11">
            {verifying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
            Verify & continue
          </Button>

          <Button onClick={generate} disabled={generating} variant="outline" className="w-full">
            <RefreshCw className={`mr-2 h-4 w-4 ${generating ? "animate-spin" : ""}`} />
            Resend OTP
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
