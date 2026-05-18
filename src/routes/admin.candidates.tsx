import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Pencil, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/admin/candidates")({
  component: CandidatesAdmin,
});

interface Candidate { id: string; name: string; party: string; symbol: string; vote_count: number }

function CandidatesAdmin() {
  const [list, setList] = useState<Candidate[]>([]);
  const [loading, setLoading] = useState(true);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Candidate | null>(null);
  const [form, setForm] = useState({ name: "", party: "", symbol: "" });
  const [saving, setSaving] = useState(false);

  const load = async () => {
    const { data } = await supabase.from("candidates").select("*").order("created_at");
    setList(data ?? []);
    setLoading(false);
  };
  useEffect(() => { load(); }, []);

  const openNew = () => { setEditing(null); setForm({ name: "", party: "", symbol: "" }); setOpen(true); };
  const openEdit = (c: Candidate) => { setEditing(c); setForm({ name: c.name, party: c.party, symbol: c.symbol }); setOpen(true); };

  const save = async () => {
    if (!form.name.trim() || !form.party.trim() || !form.symbol.trim()) {
      toast.error("All fields are required");
      return;
    }
    setSaving(true);
    const payload = { name: form.name.trim(), party: form.party.trim(), symbol: form.symbol.trim() };
    const { error } = editing
      ? await supabase.from("candidates").update(payload).eq("id", editing.id)
      : await supabase.from("candidates").insert(payload);
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(editing ? "Candidate updated" : "Candidate added");
    setOpen(false);
    load();
  };

  const remove = async (c: Candidate) => {
    if (!confirm(`Delete ${c.name}? Their votes will also be removed.`)) return;
    const { error } = await supabase.from("candidates").delete().eq("id", c.id);
    if (error) { toast.error(error.message); return; }
    toast.success("Candidate deleted");
    load();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Candidates</h1>
          <p className="text-muted-foreground mt-1">Add, edit, or remove candidates on the ballot.</p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button onClick={openNew} className="bg-gradient-primary shadow-elegant"><Plus className="mr-2 h-4 w-4" />Add candidate</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>{editing ? "Edit candidate" : "New candidate"}</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-2"><Label>Name</Label><Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} maxLength={80} /></div>
              <div className="space-y-2"><Label>Party</Label><Input value={form.party} onChange={(e) => setForm({ ...form, party: e.target.value })} maxLength={80} /></div>
              <div className="space-y-2"><Label>Symbol (emoji)</Label><Input value={form.symbol} onChange={(e) => setForm({ ...form, symbol: e.target.value })} maxLength={4} placeholder="🌅" /></div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
              <Button onClick={save} disabled={saving} className="bg-gradient-primary">{saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {loading ? <Loader2 className="h-6 w-6 animate-spin text-primary" /> : (
        <div className="grid gap-4 sm:grid-cols-2">
          {list.map((c) => (
            <Card key={c.id} className="border-border shadow-card">
              <CardContent className="p-5 flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-gradient-primary text-3xl shadow-elegant shrink-0">{c.symbol}</div>
                <div className="flex-1 min-w-0">
                  <div className="font-bold truncate">{c.name}</div>
                  <div className="text-sm text-muted-foreground truncate">{c.party}</div>
                  <div className="text-xs text-muted-foreground mt-1">{c.vote_count} vote{c.vote_count === 1 ? "" : "s"}</div>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => openEdit(c)}><Pencil className="h-4 w-4" /></Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(c)} className="text-destructive hover:text-destructive"><Trash2 className="h-4 w-4" /></Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {list.length === 0 && <p className="text-muted-foreground col-span-full text-center py-8">No candidates yet.</p>}
        </div>
      )}
    </div>
  );
}
