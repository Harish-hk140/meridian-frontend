import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { useStore } from "@/lib/store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — Meridian" },
      { name: "description", content: "Sign in or create a Meridian account." },
      { property: "og:title", content: "Sign in — Meridian" },
      { property: "og:description", content: "Sign in or create a Meridian account." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Login,
});

const schema = z.object({
  name: z.string().trim().min(2, "Enter your name"),
  email: z.string().trim().email("Enter a valid email"),
  password: z.string().min(6, "At least 6 characters"),
});

function Login() {
  const { signIn, register } = useStore();
  const navigate = useNavigate();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const run = async (mode: "in" | "up", form: HTMLFormElement) => {
    const d = Object.fromEntries(new FormData(form)) as Record<string, string>;
    const parsed = (mode === "up" ? schema : schema.omit({ name: true })).safeParse(d);
    if (!parsed.success) return setError(parsed.error.issues[0]?.message ?? "Check your details");
    setError(null);
    setBusy(true);
    try {
      if (mode === "up") await register(d["name"] ?? "", d["email"] ?? "", d["password"] ?? "");
      else await signIn(d["email"] ?? "", d["password"] ?? "");
      toast.success(mode === "up" ? "Account created" : "Welcome back");
      void navigate({ to: "/orders" });
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="text-center font-display text-3xl font-semibold">Your account</h1>
      <p className="mt-2 text-center text-sm text-muted-foreground">Demo accounts are stored in this browser only.</p>
      <Tabs defaultValue="in" className="mt-8" onValueChange={() => setError(null)}>
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="in">Sign in</TabsTrigger>
          <TabsTrigger value="up">Register</TabsTrigger>
        </TabsList>
        {(["in", "up"] as const).map((mode) => (
          <TabsContent key={mode} value={mode}>
            <form noValidate onSubmit={(e) => { e.preventDefault(); void run(mode, e.currentTarget); }} className="mt-4 space-y-4 rounded-lg border bg-card p-6">
              {mode === "up" && <div><Label htmlFor={`name-${mode}`}>Name</Label><Input id={`name-${mode}`} name="name" className="mt-1.5" /></div>}
              <div><Label htmlFor={`email-${mode}`}>Email</Label><Input id={`email-${mode}`} name="email" type="email" className="mt-1.5" /></div>
              <div><Label htmlFor={`password-${mode}`}>Password</Label><Input id={`password-${mode}`} name="password" type="password" className="mt-1.5" /></div>
              {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
              <Button type="submit" className="w-full" disabled={busy}>{busy ? "Please wait…" : mode === "in" ? "Sign in" : "Create account"}</Button>
            </form>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
}
