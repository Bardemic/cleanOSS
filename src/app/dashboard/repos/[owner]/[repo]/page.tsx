import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { redirect, notFound } from "next/navigation";
import Header from "@/components/Header/Header";
import PREventList from "@/components/PREventList/PREventList";
import RuleEditor from "@/components/RuleEditor/RuleEditor";
import styles from "./page.module.css";

interface Props {
  params: Promise<{ owner: string; repo: string }>;
}

export default async function RepoPage({ params }: Props) {
  const { owner, repo: repoName } = await params;

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/auth/login");

  const admin = createAdminClient();

  const { data: repo } = await admin
    .from("repositories")
    .select("*")
    .eq("owner", owner)
    .eq("name", repoName)
    .eq("added_by", user.id)
    .single();

  if (!repo) notFound();

  const [{ data: events }, { data: rules }] = await Promise.all([
    admin
      .from("pr_events")
      .select("*")
      .eq("repo_id", repo.id)
      .order("created_at", { ascending: false })
      .limit(50),
    admin
      .from("rules")
      .select("*")
      .eq("repo_id", repo.id),
  ]);

  return (
    <>
      <Header />
      <main className={styles.main}>
        <h1 className={styles.title}>{owner} / {repoName}</h1>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>Rules</h2>
          <RuleEditor repoId={repo.id} initialRules={rules ?? []} />
        </section>

        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>PR Activity</h2>
          <PREventList events={events ?? []} />
        </section>
      </main>
    </>
  );
}
