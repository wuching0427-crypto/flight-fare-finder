import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SiteHeader } from "@/components/SiteHeader";
import { supabase } from "@/lib/supabase";

type Mode = "signin" | "signup";

const COPY: Record<
  Mode,
  { title: string; submit: string; switchText: string; switchLink: string; switchTo: string }
> = {
  signin: {
    title: "登入 Sign in",
    submit: "登入",
    switchText: "還沒有帳號？",
    switchLink: "註冊 Sign up",
    switchTo: "/signup",
  },
  signup: {
    title: "註冊 Sign up",
    submit: "建立帳號",
    switchText: "已經有帳號？",
    switchLink: "登入 Sign in",
    switchTo: "/signin",
  },
};

export function AuthForm({ mode }: { mode: Mode }) {
  const copy = COPY[mode];
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? "/app";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "signup") {
        const { data, error: err } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/app` },
        });
        if (err) throw err;
        if (!data.session) {
          setNotice("帳號已建立，請到信箱點確認連結後再登入。");
          return;
        }
      } else {
        const { error: err } = await supabase.auth.signInWithPassword({ email, password });
        if (err) throw err;
      }
      navigate(from, { replace: true });
    } catch (err) {
      setError(translateError(err instanceof Error ? err.message : String(err)));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen">
      <SiteHeader />
      <main className="relative flex justify-center px-4 py-20">
        <div aria-hidden className="pointer-events-none absolute inset-0 bg-hero-glow" />
        <form
          onSubmit={submit}
          className="animate-fade-up relative w-full max-w-sm rounded-2xl border border-border bg-card p-8 shadow-float"
        >
          <h1 className="text-2xl font-bold">{copy.title}</h1>
          <div className="mt-6 space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">密碼 Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete={mode === "signup" ? "new-password" : "current-password"}
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 text-sm text-destructive">
              {error}
            </p>
          )}
          {notice && (
            <p role="status" className="mt-4 text-sm text-success">
              {notice}
            </p>
          )}

          <Button type="submit" className="mt-6 w-full" disabled={busy}>
            {busy ? "處理中…" : copy.submit}
          </Button>

          <p className="mt-6 text-center text-sm text-muted-foreground">
            {copy.switchText}
            <Link
              to={copy.switchTo}
              state={location.state}
              className="ml-1 font-semibold text-primary hover:underline"
            >
              {copy.switchLink}
            </Link>
          </p>
        </form>
      </main>
    </div>
  );
}

function translateError(message: string): string {
  const m = message.toLowerCase();
  if (m.includes("invalid login credentials")) return "Email 或密碼錯誤。";
  if (m.includes("already registered")) return "這個 Email 已經註冊過了，請直接登入。";
  if (m.includes("email not confirmed")) return "這個帳號還沒完成 Email 確認。";
  if (m.includes("password should be at least")) return "密碼至少要 6 個字元。";
  if (m.includes("rate limit")) return "嘗試太多次了，請稍後再試。";
  if (m.includes("is invalid")) return "這個 Email 無法使用，請換一個真實可收信的信箱。";
  if (m.includes("failed to fetch") || m.includes("networkerror") || m.includes("load failed"))
    return "連不到登入伺服器（supabase.co）。可能被擋廣告／隱私外掛擋住，請關掉外掛或改用無痕視窗再試。";
  return message;
}
