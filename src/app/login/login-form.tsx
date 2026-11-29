"use client";

import { FormEvent, useState } from "react";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";
import styles from "./login.module.css";

type Mode = "sign-in" | "sign-up";

export function LoginForm({ initialError }: { initialError?: string }) {
  const [mode, setMode] = useState<Mode>("sign-in");
  const [message, setMessage] = useState(initialError ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function syncAccount() {
    const response = await fetch("/api/auth/sync", { method: "POST", credentials: "same-origin" });
    if (!response.ok) {
      const result = await response.json().catch(() => null) as { error?: { message?: string } } | null;
      throw new Error(result?.error?.message ?? "Your RoomSync account could not be initialized.");
    }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    setIsSubmitting(true);

    const fields = new FormData(event.currentTarget);
    const email = String(fields.get("email") ?? "").trim();
    const password = String(fields.get("password") ?? "");

    try {
      const supabase = createSupabaseBrowserClient();
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
        });
        if (error) throw error;
        if (!data.session) {
          setMessage("Check your email to confirm your account, then return here to sign in.");
          return;
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
      }

      await syncAccount();
      window.location.assign("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Sign-in could not be completed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className={styles.form} onSubmit={submit}>
      <label>
        Email
        <input autoComplete="email" name="email" type="email" required />
      </label>
      <label>
        Password
        <input autoComplete={mode === "sign-in" ? "current-password" : "new-password"} minLength={8} name="password" type="password" required />
      </label>
      {message && <p className={styles.message} role="status">{message}</p>}
      <button type="submit" disabled={isSubmitting}>{isSubmitting ? "Please wait…" : mode === "sign-in" ? "Sign in" : "Create account"}</button>
      <button
        className={styles.switchMode}
        type="button"
        onClick={() => { setMode(mode === "sign-in" ? "sign-up" : "sign-in"); setMessage(""); }}
      >
        {mode === "sign-in" ? "Need an account? Create one" : "Already have an account? Sign in"}
      </button>
    </form>
  );
}
