import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Dependabot Digest",
  description: "Website for viewing a digest of dependabot vulnerabilities",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
