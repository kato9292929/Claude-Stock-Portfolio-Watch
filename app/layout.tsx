import type { Metadata } from "next";
import { GeistMono } from "geist/font/mono";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import "./globals.css";

export const metadata: Metadata = {
  title: "Claude Stock Portfolio Watch",
  description:
    "Claude が毎週選ぶ米株 paper portfolio を SPY / NASDAQ と比較して公開する長期プロジェクト。実取引なし・投資助言ではありません。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={`${GeistMono.variable} dark`}>
      <body className="flex min-h-screen flex-col">
        <SiteHeader />
        <main className="mx-auto w-full max-w-5xl flex-1 px-5 py-8">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
