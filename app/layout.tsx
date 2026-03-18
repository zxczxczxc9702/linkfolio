import type { Metadata } from "next";

import "@/app/globals.css";

export const metadata: Metadata = {
  title: "Linkfolio",
  description: "Create a personal portfolio and resume website in 3 minutes."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
