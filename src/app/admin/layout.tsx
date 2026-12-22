import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Studio — Prashant Deuja",
  robots: {
    index: false,
    follow: false,
    noarchive: true,
  },
};

export default function AdminRootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="admin-shell">{children}</div>;
}
