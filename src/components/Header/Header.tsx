import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import SignOutButton from "@/components/SignOutButton/SignOutButton";
import styles from "./Header.module.css";

export default async function Header() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        CleanOSS
      </Link>
      <nav className={styles.nav}>
        {user ? (
          <>
            <Link href="/dashboard" className={styles.link}>
              {user.user_metadata?.user_name ?? "Dashboard"}
            </Link>
            <SignOutButton />
          </>
        ) : (
          <Link href="/auth/login" className={styles.link}>
            Sign in with GitHub
          </Link>
        )}
      </nav>
    </header>
  );
}
