"use client";

import { createClient } from "@/lib/supabase/client";
import styles from "./page.module.css";

export default function LoginPage() {
  async function signInWithGitHub() {
    const supabase = createClient();
    await supabase.auth.signInWithOAuth({
      provider: "github",
      options: {
        redirectTo: `${window.location.origin}/auth/callback`,
        scopes: "read:user user:email",
      },
    });
  }

  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <h1 className={styles.title}>Sign in to CleanOSS</h1>
        <p className={styles.description}>
          Connect your GitHub account to get started.
        </p>
        <button onClick={signInWithGitHub} className={styles.button}>
          Continue with GitHub
        </button>
      </div>
    </main>
  );
}
