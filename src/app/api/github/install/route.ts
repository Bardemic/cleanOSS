import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { getInstallationRepos } from "@/lib/github/app";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const installationId = searchParams.get("installation_id");
  const setupAction = searchParams.get("setup_action");

  if (!installationId || setupAction !== "install") {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`);
  }

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/auth/login`);
  }

  const admin = createAdminClient();

  // Get the user's CleanOSS record
  const { data: cleanossUser } = await admin
    .from("users")
    .select("id")
    .eq("id", user.id)
    .single();

  if (!cleanossUser) {
    return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`);
  }

  const repos = await getInstallationRepos(Number(installationId));

  for (const repo of repos) {
    await admin.from("repositories").upsert({
      github_repo_id: repo.id,
      owner: repo.owner.login,
      name: repo.name,
      full_name: repo.full_name,
      installation_id: Number(installationId),
      added_by: user.id,
    }, { onConflict: "github_repo_id" });
  }

  return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/dashboard`);
}
