import { auth } from "@/auth";
import Alerts from "@/components/issues";
import SignIn from "@/components/sign-in";
import { signOut } from "next-auth/react";
import { Octokit } from "octokit";

import "@/styles/default.css";

export default async function Index() {
  const session = await auth();

  if (!session?.user) return <SignIn />;

  // session is not persisted, and storing in DB seems overkill, so just force re-sign
  if (!session.access_token) {
    await signOut();
    return <SignIn />;
  }

  const octokit = new Octokit({ auth: session.access_token });

  const { data } = await octokit.request("GET /user/orgs");

  // TODO: add semaphore
  const alerts = await Promise.all(
    data.map(async (org) => {
      const { data } = await octokit.request(
        "GET /orgs/{org}/dependabot/alerts",
        {
          org: org.login,
          severity: "high,critical",
          state: "open",
        }
      );
      return data;
    })
  );

  return (
    <main>
      <Alerts alerts={alerts.flat()} />
    </main>
  );
}
