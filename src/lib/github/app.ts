import { App } from "@octokit/app";

let _app: App | null = null;

function getApp(): App {
  if (!_app) {
    _app = new App({
      appId: process.env.GITHUB_APP_ID!,
      privateKey: process.env.GITHUB_APP_PRIVATE_KEY!.replace(/\\n/g, "\n"),
      webhooks: { secret: process.env.GITHUB_WEBHOOK_SECRET! },
    });
  }
  return _app;
}

export async function getInstallationOctokit(installationId: number) {
  return getApp().getInstallationOctokit(installationId);
}

export async function getInstallationToken(installationId: number): Promise<string> {
  const { createAppAuth } = await import("@octokit/auth-app");
  const auth = createAppAuth({
    appId: process.env.GITHUB_APP_ID!,
    privateKey: process.env.GITHUB_APP_PRIVATE_KEY!.replace(/\\n/g, "\n"),
  });
  const { token } = await auth({ type: "installation", installationId });
  return token;
}

export async function getInstallationRepos(installationId: number) {
  const token = await getInstallationToken(installationId);
  const res = await fetch(
    "https://api.github.com/installation/repositories?per_page=100",
    {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/vnd.github+json",
        "X-GitHub-Api-Version": "2022-11-28",
      },
    }
  );
  const data = await res.json() as { repositories: { id: number; name: string; full_name: string; owner: { login: string } }[] };
  return data.repositories;
}

export async function closeGitHubPR(installationId: number, owner: string, repo: string, pullNumber: number, comment: string) {
  const token = await getInstallationToken(installationId);
  const headers = {
    Authorization: `Bearer ${token}`,
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "Content-Type": "application/json",
  };
  await fetch(`https://api.github.com/repos/${owner}/${repo}/issues/${pullNumber}/comments`, {
    method: "POST",
    headers,
    body: JSON.stringify({ body: comment }),
  });
  await fetch(`https://api.github.com/repos/${owner}/${repo}/pulls/${pullNumber}`, {
    method: "PATCH",
    headers,
    body: JSON.stringify({ state: "closed" }),
  });
}

export async function verifyWebhookSignature(
  payload: string,
  signature: string
): Promise<boolean> {
  try {
    const { verify } = await import("@octokit/webhooks-methods");
    return verify(process.env.GITHUB_WEBHOOK_SECRET!, payload, signature);
  } catch {
    return false;
  }
}
