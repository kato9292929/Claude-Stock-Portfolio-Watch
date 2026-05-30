# 📈 Claude Stock Portfolio Watch

**Claude が選んだ米株 paper portfolio（仮想ポートフォリオ・10 銘柄）を毎週更新し、SPY / NASDAQ と比較してパフォーマンスを公開する長期プロジェクトです。**

海外の「AI エージェントに資金を与えて株を選ばせる公開長期プロジェクト」の **日本語 / APAC 視点版**。銘柄選定は **Claude API の出力をそのまま** 掲載し、人間による編集は行いません。

---

## ⚠️ 免責事項 / Disclaimer

- これは **paper portfolio（仮想ポートフォリオ）** です。**実際の売買は一切行っていません。**
- 本プロジェクトの内容は **投資助言ではありません。** 特定の銘柄の売買を推奨するものではありません。
- 銘柄選定は **Claude API の出力をそのまま** 公開しており、人間による編集・選別は行っていません。
- 過去のパフォーマンスは将来の結果を保証しません。**投資判断はすべてご自身の責任で行ってください。**
- This is a **paper portfolio**. **No real money is traded. This is NOT investment advice.**

すべてのページ・記事にこの免責が明示されます。

---

## 仕組み

```
週次 (月曜)  scripts/update-portfolio.ts
  1. x402 endpoint (内部認証) から米株 universe / 大口の動き / APAC マクロを取得
  2. Claude API に渡して「来週の 10 銘柄 + weight + thesis」を JSON で生成
  3. data/portfolio-history.json に追記（前週との diff も保存）

日次          scripts/update-performance.ts
  1. 保有銘柄の終値 + SPY / NASDAQ(QQQ) の終値を取得
  2. 開始日からの累積リターンを計算
  3. data/performance-history.json に追記

公開          Next.js サイト（/ 現在, /history 履歴, /stocks/[ticker] 詳細）
              + GET /api/portfolio/current（外部 agent 向け JSON）
```

`data/*.json` は **git にコミットして履歴を残します**（透明性のため）。

---

## リポジトリ構成

```
x402-claude-portfolio/
├── app/                              # Next.js App Router
│   ├── page.tsx                      # トップ・現在の portfolio + パフォーマンス
│   ├── history/page.tsx              # 過去の変更履歴 + 推移グラフ
│   ├── stocks/[ticker]/page.tsx      # 各銘柄の thesis 詳細
│   └── api/
│       ├── portfolio/current/route.ts        # 現在の portfolio を JSON で返す
│       └── cron/
│           ├── update-portfolio/route.ts     # Vercel Cron (週次)
│           └── update-performance/route.ts   # Vercel Cron (日次)
├── components/                       # Disclaimer, PerformanceChart (recharts)
├── data/
│   ├── portfolio-history.json        # 週次更新の履歴
│   └── performance-history.json      # SPY / NASDAQ vs portfolio
├── lib/
│   ├── claude.ts                     # Claude API ラッパー + prompt 設計
│   ├── x402Internal.ts               # 内部認証で x402 endpoint を叩く
│   ├── benchmarks.ts                 # SPY / NASDAQ(QQQ) 取得 (yahoo / alphavantage)
│   ├── portfolio.ts                  # portfolio 計算・diff ロジック
│   ├── jobs.ts                       # 週次/日次ジョブ本体
│   └── ...                           # config, data, types, cronAuth
├── scripts/
│   ├── update-portfolio.ts           # 週次実行
│   └── update-performance.ts         # 日次実行
├── .github/workflows/update.yml      # データ更新を自動コミット (推奨ランナー)
└── vercel.json                       # Vercel Cron スケジュール
```

---

## セットアップ

```bash
npm install
cp .env.example .env.local   # 値を埋める（.env.local は git 管理外）
npm run dev                  # http://localhost:3000
```

### 環境変数

| 変数 | 必須 | 説明 |
| --- | --- | --- |
| `ANTHROPIC_API_KEY` | ✅ | Claude API キー（週次の銘柄選定に使用） |
| `ANTHROPIC_MODEL` | – | 使用モデル（既定: `claude-opus-4-7`） |
| `INTERNAL_API_KEY` | ✅ | x402 endpoint を叩く内部共有シークレット（`x-internal-api-key` / `Authorization: Bearer` で送信） |
| `OSD_STOCKS_URL` | – | osd `/api/stocks`（既定値あり） |
| `OSD_ANALYST_URL` | – | osd `/api/analyst`（既定値あり） |
| `SMART_MONEY_URL` | – | smartmoneyscreener（既定値あり） |
| `APAC_MACRO_URL` | – | APAC Macro Dashboard（既定値あり） |
| `BENCHMARK_PROVIDER` | – | `yahoo`（既定・無料）または `alphavantage` |
| `ALPHAVANTAGE_API_KEY` | – | `alphavantage` 使用時のみ必須（無料枠） |
| `CRON_SECRET` | – | Vercel Cron ルートの保護用シークレット |
| `PORTFOLIO_START_DATE` | – | 開始日（既定: `2026-06-02`） |

**コードに秘密情報を直書きしないでください。** すべて `.env.local` / Vercel / GitHub Secrets 経由で渡します。

---

## 初回 portfolio の生成（手動実行）

```bash
# 1. 最初のポートフォリオを生成 → data/portfolio-history.json に追記
npm run update:portfolio

# 2. 当日のパフォーマンス基準値を記録 → data/performance-history.json に追記
npm run update:performance

# 3. 透明性のためコミット
git add data/
git commit -m "data: initial portfolio + baseline"
git push
```

> スクリプトは `.env.local` / `.env` を自動で読み込みます（dotenv 不要）。

---

## デプロイ / Cron 設定

### Web サイト（Vercel）

1. このリポジトリを Vercel にインポート
2. Project Settings → Environment Variables に上表の変数を設定
3. Deploy（`vercel.json` の Cron スケジュールが自動で有効化されます）

```jsonc
// vercel.json
"crons": [
  { "path": "/api/cron/update-portfolio",   "schedule": "0 21 * * 1" },  // 月 21:00 UTC = 火 06:00 JST
  { "path": "/api/cron/update-performance", "schedule": "30 21 * * *" }  // 21:30 UTC   = 翌 06:30 JST
]
```

Vercel Cron は自動で `Authorization: Bearer $CRON_SECRET` を送ります。`CRON_SECRET` を設定するとルートが保護されます。

### データの永続化（重要）

Vercel のファイルシステムは **ephemeral（揮発性）** のため、Cron ルートからの書き込みは git にコミットされません。**git にコミットして履歴を残す**という本プロジェクトの方針のため、データ更新は **GitHub Actions（`.github/workflows/update.yml`）またはローカル / CI** で実行することを推奨します。

GitHub Actions を使う場合:

1. リポジトリの Settings → Secrets and variables → Actions に
   `ANTHROPIC_API_KEY`, `INTERNAL_API_KEY`（必要に応じて `ANTHROPIC_MODEL` など）を登録
2. ワークフローがスケジュール実行され、更新後の `data/*.json` を自動コミット・push します
3. 手動実行は Actions タブ → "Update paper portfolio" → Run workflow（`portfolio` / `performance` を選択）

Vercel Cron はサイトのトリガーとして残しつつ、永続化は Actions に任せる構成が安全です。

---

## API

`GET /api/portfolio/current` — 現在の portfolio + 最新パフォーマンスを JSON で返します（CORS 開放・外部 agent / tool 向け）。

```json
{
  "disclaimer": "Paper portfolio. NOT real trading. NOT investment advice. ...",
  "start_date": "2026-06-02",
  "updated_at": "2026-06-02T21:00:00.000Z",
  "model": "claude-opus-4-7",
  "rationale": "...",
  "holdings": [{ "ticker": "NVDA", "weight": 0.1, "thesis": "...", "entry_price": 123.45, "entry_date": "2026-06-02" }],
  "performance": { "as_of": "2026-06-02", "portfolio": 0.0, "spy": 0.0, "nasdaq": 0.0 }
}
```

---

## 公開チャネル

- **Web サイト**: 本リポジトリ（Vercel）
- **note / X**: 週次の更新を連続発信（各記事にも免責を明示）

---

## ライセンス

MIT License. 免責事項は上記のとおり。本ソフトウェアおよびデータは「現状有姿」で提供され、いかなる保証も行いません。投資判断・損益についての責任は負いません。
