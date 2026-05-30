// Compact in-page disclaimer shown at the top of every page (in addition to
// the persistent footer disclaimer). Required on all pages.

export default function Disclaimer() {
  return (
    <div className="disclaimer">
      ⚠️ <strong>検証フェーズ・実取引なし・投資助言ではありません。</strong>{" "}
      これは Claude が選んだ銘柄を記録する paper portfolio
      （仮想ポートフォリオ）であり、人間による編集は行っていません。
    </div>
  );
}
