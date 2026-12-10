# pct100-v3 β 限定レビュー計画

- **期間**: **2026-12-10 〜 2026-12-17**（本番切替は実施しない）
- **β URL**: https://cocoa3j21.github.io/ai-budget-meter-site/beta-v3/
- **チェックリスト**: [BETA_REVIEW_CHECKLIST.md](./BETA_REVIEW_CHECKLIST.md)

---

## 1. レビュー対象者（2〜3名）

| 役割 | 人数 | 希望スキル |
|------|-----:|------------|
| プロダクトオーナー（意思決定） | 1 | v2 本番表の利用者視点・ランク解釈 |
| 技術レビュア（サイト/データ） | 1 | GitHub Pages・JSON・コンソール確認 |
| 任意: コミュニティ代表 | 0〜1 | モバイル閲覧・文言の分かりやすさ |

※ 同一人物が複役可。最低 **2名** で checklist 実施。

---

## 2. 見てもらう観点

1. **誤解防止**: 「v3%」「S〜F」が本番 v2（75/60）と混同されないか。
2. **X Subscription**: provisional 注記で十分か（期待と v3 D/E の落差）。
3. **Alibaba 4段**: β 上の順位感が公式クレジット制と矛盾しないか（文言のみ、採点変更はしない）。
4. **pending 2件**: 「未評価」表示が妥当か。
5. **UX**: 375px で表・詳細が使えるか。
6. **SEO**: noindex で問題ないか（ブックマーク直URL運用のみ想定）。

---

## 3. フィードバック記録先

| 種別 | 場所 |
|------|------|
| 構造化メモ | `D:/Workspace/ai_budget_meter_design_v2/scoring_rebuild_3axes_20261210/BETA_FEEDBACK_LOG.md`（**新規作成はレビュー開始時**・1行1件） |
| checklist 実施記録 | 本リポジトリ `BETA_REVIEW_CHECKLIST.md` 冒頭の実施日欄 |
| 重大不具合 | GitHub Issue（`ai-budget-meter-site`）ラベル `beta-v3` |

記録テンプレ（FEEDBACK_LOG）:

```text
- YYYY-MM-DD | 記録者 | plan/領域 | 観点 | 重大度(P1-P3) | 内容 | 対応状態
```

---

## 4. 修正優先度

| 優先度 | 定義 | 例 | 対象リポジトリ |
|--------|------|-----|----------------|
| **P1** | 本番 v2 破壊・誤表示・個人情報 | tier 混入、本番に v3 漏れ | **site 本番ファイルは触らず**即 revert |
| **P2** | β データ誤り・文言で誤解 | scored 件数不一致、X 注記不足 | `v3_beta.json` / `beta-v3/*` のみ |
| **P3** | 見た目・マイナー UX | 列幅、色 | `beta.css` のみ |
| **Out** | v3 式・境界・採点変更 | Alibaba 再採点、profile 変更 | 設計ディレクトリ・**別承認** |

---

## 5. 本番切替の判断条件（βレビューでは GO しない）

以下を **すべて** 満たすまで本番 v2 置換（方針 A）は行わない（[V3_PRODUCTION_DECISION.md](../ai_budget_meter_design_v2/scoring_rebuild_3axes_20261210/V3_PRODUCTION_DECISION.md) 準拠）。

1. β checklist **2名以上 PASS**、P1/P2 オープンゼロ。
2. X Subscription **provisional** の公開文言・ステークホルダー承認。
3. pending 2 の扱い（表に残す / 除外）の明示決定。
4. 境界説明（75/60 vs S〜F）の告知文案確定。
5. **明示指示**による site 本番 UI 切替 PR（今回スコープ外）。

βフェーズの完了成果物: フィードバックログ + checklist PASS + `v3_beta.json` 再生成手順の運用確認。

---

## 6. レビュー期間の終了判定（2026-12-17 時点）

以下を **すべて** 満たしたら「β限定レビュー完了」とする（**本番 v3 切替は別承認**）。

| # | 条件 |
|---|------|
| 1 | **P1 = 0件**（オープン・未解消とも） |
| 2 | **P2 = 0件**、またはすべて「解消」または「見送り（理由付き・PO承認）」 |
| 3 | **用語誤解ゼロ** — 6観点（[BETA_REVIEW_KIT.md](../ai_budget_meter_design_v2/scoring_rebuild_3axes_20261210/BETA_REVIEW_KIT.md)）で、レビュアー全員が「混同なし」または指摘が P3 以下でクローズ |
| 4 | **モバイル操作可能** — 375px で表スクロール・詳細トグルが少なくとも 2名が PASS |
| 5 | **checklist** — `BETA_REVIEW_CHECKLIST.md` を **2名以上**が記録付き PASS |
| 6 | **本番切替** — `V3_PRODUCTION_DECISION.md` のゲートを満たすまで **実施しない**（明示承認必須） |

未達の場合: 期間延長または P1/P2 対応後に再レビュー（**β のみ**修正可、本番4ファイル不可）。

---

## 7. β文言・アクセシビリティ（2026-12-10 対応）

P2/P3 対応済み（`beta-v3/*` のみ・`v3_beta.json` 非変更）:

- タイトル・h1を「β版 v3試算一覧」、警告に「正式な順位ではありません」
- pending 詳細に未採点理由、ラベル日本語化（評価状況 / 不足している入力 / 総合%）
- skip link（`#plan-table`）、X Subscription の `evidence_note` は詳細パネルのみ