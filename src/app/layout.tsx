import type { Metadata } from "next";
import "./globals.css";
import PostHogProvider from "@/components/PostHogProvider/PostHogProvider";

export const metadata: Metadata = {
  title: "CleanOSS",
  description: "Keep AI-generated PRs out of your open source repo.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>
        <PostHogProvider>{children}</PostHogProvider>
      </body>
    </html>
  );
}
