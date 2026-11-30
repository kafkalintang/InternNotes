
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InternNotes | Developer Workspace",
  description:
    "Your personal internship workspace to manage notes, tasks, projects and technical knowledge.",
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
