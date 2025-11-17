import type { ReactNode } from "react";

export const metadata = {
  title: "Lab 1 – Hello Next.js",
  description: "Base Next.js app in Docker"
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body style={{ fontFamily: "system-ui, sans-serif" }}>{children}</body>
    </html>
  );
}
