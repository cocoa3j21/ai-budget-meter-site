# βページ（/beta-v3/）レビュー Checklist

- **対象 URL（本番）**: https://cocoa3j21.github.io/ai-budget-meter-site/beta-v3/
- **site 参照 HEAD**: `1d3dbc8` 以降（β + CI 同梱）
- **本番 v2**: ルート `index.html` — **本チェックリストでは変更しない**

実施日: 2026-12-10　実施者: 運営者（ソロ）　結果: PASS

---

## 1. 表示（レイアウト）

| # | 項目 | 手順 | OK |
|---|------|------|:--:|
| 1.1 | Desktop（≥1024px） | 表・メタ・S〜F説明が読める | ☐ |
| 1.2 | 375px | DevTools 幅 375。表が横スクロールし、主要列が見える | ☐ |
| 1.3 | 640px 境界 | 641px で詳細常時表示、640px 以下で「詳細を表示」トグル | ☐ |

## 2. noindex

| # | 項目 | 手順 | OK |
|---|------|------|:--:|
| 2.1 | meta robots | `beta-v3/index.html` ソースに `noindex,nofollow` | ☐ |
| 2.2 | インデックス方針 | sitemap に `/beta-v3/` を**追加していない** | ☐ |

## 3. v2 比較不可の警告

| # | 項目 | OK |
|---|------|:--:|
| 3.1 | ページ上部に「β版」「v2と直接比較できない」文言 | ☐ |
| 3.2 | フッター付近に本番データ未変更の注記 | ☐ |

## 4. S〜F の説明

| # | 項目 | OK |
|---|------|:--:|
| 4.1 | 90/80/70/60/50/40 の表がある | ☐ |
| 4.2 | 本番 v2 は A≥75 / B≥60 の脚注がある | ☐ |

## 5. X Subscription（provisional）

| # | 項目 | OK |
|---|------|:--:|
| 5.1 | Plus / Premium 行に Grok FAQ・C2=1.5・provisional 注記 | ☐ |
| 5.2 | 「Cursor IDE 単体ではない」旨 | ☐ |

## 6. pending 表示

| # | 項目 | OK |
|---|------|:--:|
| 6.1 | `cursor-pro` / `kimi-coding` がランク「未評価」 | ☐ |
| 6.2 | v3% が「—」 | ☐ |
| 6.3 | データ件数が **scored 13 / pending 2（全 15）** | ☐ |

## 7. ソート・詳細

| # | 項目 | OK |
|---|------|:--:|
| 7.1 | scored は S→…→F の順（同ランク内は v3% 降順） | ☐ |
| 7.2 | pending は一覧の末尾 | ☐ |
| 7.3 | 詳細に能力・価格（柱A）/持続性・枠（柱B）/月額契約（柱C）・v3_status・missing_inputs | ☐ |

## 8. コンソールエラー

| # | 項目 | OK |
|---|------|:--:|
| 8.1 | `data/v3_beta.json` の fetch が 200 | ☐ |
| 8.2 | DevTools Console にエラーなし | ☐ |

## 9. 本番 v2 への戻りリンク

| # | 項目 | OK |
|---|------|:--:|
| 9.1 | 「本番 v2 比較表へ戻る」リンクが `../index.html` 等で動作 | ☐ |

## 10. 本番トップに β リンクなし

| # | 項目 | OK |
|---|------|:--:|
| 10.1 | ルート `index.html` に `beta-v3` 文字列・リンクなし | ☐ |
| 10.2 | `app.js` に β 誘導バナーなし | ☐ |

## 11. CI deploy 成功

| # | 項目 | OK |
|---|------|:--:|
| 11.1 | 直近 push の「Validate and Deploy to GitHub Pages」が green | ☐ |
| 11.2 | smoke: 本番10 URL + `beta-v3/index.html` + `v3_beta.json` が 200 | ☐ |

## 12. ロールバック手順（βのみ）

1. site で `beta-v3/` 削除または revert コミット（**本番4ファイルは触らない**）。
2. 必要なら `deploy-pages.yml` から β 同梱を revert（**別承認**）。
3. `git push origin main`（force push 禁止）。
4. 確認: ルート v2 が従来どおり・`/beta-v3/` が 404 でも本番表は維持。

---

## データ更新時（運用）

```bash
# site リポジトリルートで
python tools/build_v3_beta.py
# 検証のみ
python tools/build_v3_beta.py --dry-run
```

分析 JSON は設計ディレクトリ正本（`subscriptions_tier_v3_all_analysis.json`）を `--analysis` で指定。  
**`subscriptions_tier.json`（本番 tier）は読み取りのみ。**