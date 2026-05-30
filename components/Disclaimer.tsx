// Compact in-page disclaimer shown on every page (in addition to the footer).
// Styled to match the dark terminal aesthetic: muted text inside a thin border,
// with a subtle gold left rule so it reads as "system notice" rather than alarm.

export default function Disclaimer() {
  return (
    <div className="rounded-md border border-zinc-800 border-l-2 border-l-gold/60 bg-zinc-950 px-4 py-3 text-xs leading-relaxed text-zinc-400">
      <span className="text-gold">※</span>{" "}
      <span className="text-zinc-300">
        検証フェーズ・実取引なし・投資助言ではありません。
      </span>{" "}
      これは Claude が選んだ銘柄を記録する paper portfolio
      （仮想ポートフォリオ）であり、人間による編集は行っていません。
    </div>
  );
}
