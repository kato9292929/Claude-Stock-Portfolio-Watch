import Link from "next/link";
import GoldGlow from "@/components/GoldGlow";

export default function NotFound() {
  return (
    <div className="space-y-4 py-16 text-center">
      <GoldGlow as="h1" className="text-5xl font-bold">
        404
      </GoldGlow>
      <p className="text-zinc-400">ページが見つかりませんでした。</p>
      <Link href="/" className="inline-block text-sm text-gold hover:underline">
        ← Portfolio に戻る
      </Link>
    </div>
  );
}
