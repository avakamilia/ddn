import NextAuth from "next-auth";
import Github from "next-auth/providers/github";
import { JWT } from "next-auth/jwt";

declare module "next-auth" {
  interface Session {
    access_token: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    access_token: string;
  }
}

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Github({ authorization: { params: { scope: "repo user read:org" } } }),
  ],
  callbacks: {
    jwt({ token, account }): JWT {
      if (account && account.access_token) {
        token.access_token = account.access_token;
      }
      return token;
    },
    session({ session, token }) {
      session.access_token = token.access_token;
      return session;
    },
  },
});
