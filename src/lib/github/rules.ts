import type { SupabaseClient } from "@supabase/supabase-js";

export async function evaluateRules(
  githubUserId: number,
  repoId: string,
  supabase: SupabaseClient
): Promise<{ banned: boolean; reason: string | null }> {
  const { data: rules } = await supabase
    .from("rules")
    .select("*")
    .eq("repo_id", repoId);

  if (!rules || rules.length === 0) return { banned: false, reason: null };

  const { data: events } = await supabase
    .from("pr_events")
    .select("*")
    .eq("repo_id", repoId)
    .eq("github_user_id", githubUserId);

  const allEvents = events ?? [];

  for (const rule of rules) {
    if (rule.type === "ai_pr_count") {
      const aiCount = allEvents.filter((e) => e.flagged_as_ai).length;
      if (aiCount >= rule.threshold) {
        const reason = `Banned: ${aiCount} AI-flagged PRs across all repos (threshold: ${rule.threshold})`;
        if (rule.action === "ban") {
          return { banned: true, reason };
        }
      }
    }

    if (rule.type === "closed_pr_ratio") {
      const closed = allEvents.filter((e) => e.status === "closed" && e.auto_closed).length;
      const total = allEvents.length;
      if (total > 0 && closed >= rule.threshold) {
        const reason = `Banned: ${closed} auto-closed PRs (threshold: ${rule.threshold})`;
        if (rule.action === "ban") {
          return { banned: true, reason };
        }
      }
    }
  }

  return { banned: false, reason: null };
}
