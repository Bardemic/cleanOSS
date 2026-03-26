import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect } from "next/navigation";
import Header from "@/components/Header/Header";
import RepoCard from "@/components/RepoCard/RepoCard";
import styles from "./page.module.css";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const admin = createAdminClient();
  const { data: repos } = await admin
    .from("repositories")
    .select("*")
    .eq("added_by", user.id)
    .order("created_at", { ascending: false });

  const installUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG}/installations/new`;

  return (
    <>
      <Header />
      <main className={styles.main}>
        <div className={styles.header}>
          <h1 className={styles.title}>Your Repositories</h1>
          <a href={installUrl} className={styles.addBtn}>
            + Add Repository
          </a>
        </div>

        {repos && repos.length > 0 ? (
          <div className={styles.grid}>
            {repos.map((repo) => (
              <RepoCard
                key={repo.id}
                owner={repo.owner}
                name={repo.name}
                fullName={repo.full_name}
              />
            ))}
          </div>
        ) : (
          <div className={styles.empty}>
            <p>No repositories connected yet.</p>
            <a href={installUrl} className={styles.addBtn}>
              Connect your first repo →
            </a>
          </div>
        )}
      </main>
    </>
  );
}
