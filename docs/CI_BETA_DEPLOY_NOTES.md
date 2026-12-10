# CI: beta-v3 と本番 Pages デプロイの安全性メモ

対象: `.github/workflows/deploy-pages.yml`（site HEAD `1d3dbc8` 以降）

## 現状の挙動

| 観点 | 結果 |
|------|------|
| 本番ルート10ファイル | `_site` 直下は **厳密に10ファイルのみ**（許可リスト）。`beta-v3/` はサブディレクトリのため本番ルート検証に影響しない |
| β 同梱 | `cp -r beta-v3 _site/` で本番ファイルと一緒に artifact 化 |
| deploy ゲート | `deploy` は `needs: validate`。**validate 失敗時は deploy ジョブは走らない**（本番も β も未更新） |
| smoke test | 本番10 URL **と** `beta-v3/index.html` / `v3_beta.json` の **両方** が 200 必須 |
| β のみ壊れた場合 | validate 失敗 → **前回成功デプロイの Pages が残る**（部分デプロイなし） |

## 本番のみ vs β 込みの分離

| 方式 | 現状 |
|------|------|
| 本番のみデプロイ | **不可**（単一 workflow・単一 artifact） |
| β 込みデプロイ | **既定**（main への push で常に同梱） |

## 改善案（実装は別承認）

1. **workflow_dispatch 入力** `include_beta: true|false` で assemble 段階を分岐。`false` 時は従来10ファイルのみ（緊急本番 hotfix 用）。
2. **β 専用 workflow** を別ファイルにし、本番 workflow から `beta-v3` 必須を外す（β 更新は手動または analysis 更新時のみ）。
3. **validate 内で `python tools/build_v3_beta.py --dry-run`** を追加し、リポジトリ内 `v3_beta.json` が分析正本と整合するか CI で検知（分析パスは checkout から design を submodule/artifact で渡す必要あり）。

## 運用上の注意

- 本番 `index.html` / `app.js` / `style.css` / `subscriptions_tier.json` を **変更しない** hotfix でも、現状は **β smoke が通る限り** 同じデプロイに β が含まれる。
- β を一時的に外すには `beta-v3` ディレクトリを revert するか、workflow の β ブロックを revert する（いずれも commit + push、force push 禁止）。