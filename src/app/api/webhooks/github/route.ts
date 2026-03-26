import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { closeGitHubPR, verifyWebhookSignature } from "@/lib/github/app";
import { evaluateRules } from "@/lib/github/rules";

export async function POST(request: NextRequest) {
  const payload = await request.text();
  const signature = request.headers.get("x-hub-signature-256") ?? "";
  const event = request.headers.get("x-github-event");

  const valid = await verifyWebhookSignature(payload, signature);
  if (!valid) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  if (event !== "pull_request") return NextResponse.json({ ok: true });

  const body = JSON.parse(payload);
  if (body.action !== "opened") return NextResponse.json({ ok: true });

  const supabase = createAdminClient();

  const githubRepoId = body.repository.id as number;
  const prNumber = body.pull_request.number as number;
  const prAuthorId = body.pull_request.user.id as number;
  const prAuthorLogin = body.pull_request.user.login as string;

  // Look up the repo in our DB
  const { data: repo } = await supabase
    .from("repositories")
    .select("*")
    .eq("github_repo_id", githubRepoId)
    .single();

  if (!repo) return NextResponse.json({ ok: true }); // repo not managed by CleanOSS

  const [owner, repoName] = repo.full_name.split("/");

  let autoClosed = false;
  let closeReason: string | null = null;

  // Check if the author is registered with CleanOSS
  const { data: registeredUser } = await supabase
    .from("users")
    .select("id")
    .eq("github_id", prAuthorId)
    .single();

  if (!registeredUser) {
    closeReason = `Hi @${prAuthorLogin} — this repository uses [CleanOSS](${process.env.NEXT_PUBLIC_APP_URL}) to verify contributors. Please connect your GitHub account at ${process.env.NEXT_PUBLIC_APP_URL} before opening a pull request.`;
  } else {
    // Check if banned
    const { data: ban } = await supabase
      .from("bans")
      .select("reason")
      .eq("repo_id", repo.id)
      .eq("github_user_id", prAuthorId)
      .single();

    if (ban) {
      closeReason = `Hi @${prAuthorLogin} — you have been banned from contributing to this repository. Reason: ${ban.reason}`;
    }
  }

  if (closeReason) {
    await closeGitHubPR(repo.installation_id, owner, repoName, prNumber, closeReason);
    autoClosed = true;
  }

  // Record the event
  await supabase.from("pr_events").insert({
    repo_id: repo.id,
    pr_number: prNumber,
    github_user_id: prAuthorId,
    github_username: prAuthorLogin,
    status: autoClosed ? "closed" : "opened",
    auto_closed: autoClosed,
  });

  // Evaluate rules for future enforcement (only for registered users)
  if (registeredUser) {
    const { banned, reason } = await evaluateRules(prAuthorId, repo.id, supabase);
    if (banned && reason) {
      await supabase.from("bans").upsert({
        repo_id: repo.id,
        github_user_id: prAuthorId,
        github_username: prAuthorLogin,
        reason,
      }, { onConflict: "repo_id,github_user_id" });
    }
  }

  return NextResponse.json({ ok: true });
}
