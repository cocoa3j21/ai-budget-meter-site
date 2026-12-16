#!/usr/bin/env python3
"""Generate beta-v3/data/v3_beta.json from pct100-v3 analysis JSON (read-only sources)."""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path
from typing import Any, Dict, List, Optional, Tuple

SITE_ROOT = Path(__file__).resolve().parent.parent
DEFAULT_TIER = SITE_ROOT / "subscriptions_tier.json"
DEFAULT_OUTPUT = SITE_ROOT / "beta-v3" / "data" / "v3_beta.json"
DEFAULT_ANALYSIS = (
    SITE_ROOT.parent
    / "ai_budget_meter_design_v2"
    / "scoring_rebuild_3axes_20261210"
    / "subscriptions_tier_v3_all_analysis.json"
)

X_SUBSCRIPTION_IDS = frozenset({"cursor-plus", "cursor-premium"})
PENDING_IDS = frozenset({"cursor-pro", "kimi-coding"})
EVIDENCE_NOTE = (
    "柱C（枯渇後・C2）は Grok 料金 FAQ に基づく暫定評価（C2=1.5・provisional）。"
    "Cursor IDE 単体プランではありません。"
)

VALID_RANKS = frozenset("SABCDEF")
PLAN_REQUIRED_KEYS = frozenset(
    {
        "plan_id",
        "plan_name",
        "provider",
        "price_usd",
        "total_percent_v3",
        "rank_v3",
        "pillar_a",
        "pillar_b",
        "pillar_c",
        "v3_status",
        "missing_inputs",
    }
)

ABS_PATH_RE = re.compile(
    r"(?:[A-Za-z]:[\\/]|/Workspace/|\\\\|D:/|D:\\\\)",
    re.IGNORECASE,
)


def load_json(path: Path) -> Dict[str, Any]:
    with path.open(encoding="utf-8") as f:
        return json.load(f)


def tier_lookup(tier: Dict[str, Any]) -> Dict[str, Dict[str, Any]]:
    return {p["plan_id"]: p for p in tier.get("plans", []) if p.get("plan_id")}


def build_plan_row(row: Dict[str, Any], tier_plan: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    pid = row["plan_id"]
    item: Dict[str, Any] = {
        "plan_id": pid,
        "plan_name": row.get("plan_name"),
        "provider": tier_plan.get("provider") if tier_plan else None,
        "price_usd": tier_plan.get("price_usd") if tier_plan else None,
        "total_percent_v3": row.get("total_percent_v3"),
        "rank_v3": row.get("rank_v3"),
        "pillar_a": row.get("axis_a"),
        "pillar_b": row.get("axis_b"),
        "pillar_c": row.get("axis_c"),
        "v3_status": row.get("v3_status"),
        "missing_inputs": list(row.get("missing_inputs") or []),
    }
    if pid in X_SUBSCRIPTION_IDS:
        item["evidence_note"] = EVIDENCE_NOTE
    return item


def build_document(analysis: Dict[str, Any], tier: Dict[str, Any]) -> Dict[str, Any]:
    by_id = tier_lookup(tier)
    plans: List[Dict[str, Any]] = []
    for row in analysis.get("plans", []):
        pid = row.get("plan_id")
        if not pid:
            raise ValueError("analysis plan missing plan_id")
        plans.append(build_plan_row(row, by_id.get(pid)))

    summary_src = analysis.get("summary") or {}
    return {
        "schema_version": "v3-beta-display-1",
        "status": "analysis_only",
        "profile_status": analysis.get("profile_status", "provisional"),
        "generated_at": analysis.get("generated_at"),
        "source_head_dev": analysis.get("source_head"),
        "rank_scale": "S90/A80/B70/C60/D50/E40/F",
        "comparison_warning": (
            "v2本番ランク（A75/B60）および4軸100点と直接比較できません。"
        ),
        "summary": {
            "plan_count": summary_src.get("plan_count", len(plans)),
            "v3_scored_count": summary_src.get("v3_scored_count"),
            "pending_plan_count": summary_src.get("pending_plan_count"),
        },
        "plans": plans,
    }


def validate_document(doc: Dict[str, Any]) -> Tuple[bool, List[str]]:
    errors: List[str] = []
    raw = json.dumps(doc, ensure_ascii=False)
    if ABS_PATH_RE.search(raw):
        errors.append("absolute path pattern found in serialized JSON")

    if "比較できません" not in doc.get("comparison_warning", ""):
        errors.append("comparison_warning Japanese text missing or corrupted")

    summary = doc.get("summary") or {}
    plans = doc.get("plans") or []
    if len(plans) != 15:
        errors.append(f"plan_count expected 15, got {len(plans)}")
    if summary.get("plan_count") != 15:
        errors.append(f"summary.plan_count expected 15, got {summary.get('plan_count')}")

    scored = [p for p in plans if p.get("v3_status") == "scored"]
    pending = [p for p in plans if p.get("v3_status") == "pending"]
    if len(scored) != 13:
        errors.append(f"v3_scored_count expected 13, got {len(scored)}")
    if summary.get("v3_scored_count") != 13:
        errors.append(f"summary.v3_scored_count expected 13, got {summary.get('v3_scored_count')}")
    if len(pending) != 2:
        errors.append(f"pending expected 2, got {len(pending)}")
    if summary.get("pending_plan_count") != 2:
        errors.append(f"summary.pending_plan_count expected 2, got {summary.get('pending_plan_count')}")

    pending_ids = {p["plan_id"] for p in pending}
    if pending_ids != PENDING_IDS:
        errors.append(f"pending plan_ids expected {PENDING_IDS}, got {pending_ids}")

    for p in plans:
        missing_keys = PLAN_REQUIRED_KEYS - set(p.keys())
        if missing_keys:
            errors.append(f"{p.get('plan_id')}: missing keys {missing_keys}")
        if not (p.get("provider") or "").strip():
            errors.append(f"{p.get('plan_id')}: provider missing or empty")
        status = p.get("v3_status")
        rank = p.get("rank_v3")
        if status == "pending":
            if rank is not None:
                errors.append(f"{p['plan_id']}: pending must have rank_v3 null")
        elif status == "scored":
            if rank not in VALID_RANKS:
                errors.append(f"{p['plan_id']}: invalid rank_v3 {rank!r}")
        elif status == "insufficient_inputs":
            if rank is not None:
                errors.append(f"{p['plan_id']}: insufficient must have rank_v3 null")
        elif rank is not None and rank not in VALID_RANKS:
            errors.append(f"{p['plan_id']}: invalid rank_v3 {rank!r}")

    for pid in X_SUBSCRIPTION_IDS:
        match = next((p for p in plans if p["plan_id"] == pid), None)
        if not match or not match.get("evidence_note"):
            errors.append(f"{pid}: evidence_note required")

    return (len(errors) == 0, errors)


def main(argv: Optional[List[str]] = None) -> int:
    parser = argparse.ArgumentParser(description="Build beta-v3/data/v3_beta.json from v3 analysis")
    parser.add_argument(
        "--analysis",
        type=Path,
        default=DEFAULT_ANALYSIS,
        help="subscriptions_tier_v3_all_analysis.json (read-only)",
    )
    parser.add_argument(
        "--tier",
        type=Path,
        default=DEFAULT_TIER,
        help="subscriptions_tier.json for provider/price (read-only)",
    )
    parser.add_argument(
        "--output",
        type=Path,
        default=DEFAULT_OUTPUT,
        help="Output path under beta-v3/data/",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="Validate only; do not write output",
    )
    args = parser.parse_args(argv)

    if not args.analysis.is_file():
        print(f"ERROR: analysis not found: {args.analysis}", file=sys.stderr)
        return 2
    if not args.tier.is_file():
        print(f"ERROR: tier not found: {args.tier}", file=sys.stderr)
        return 2

    analysis = load_json(args.analysis)
    tier = load_json(args.tier)
    doc = build_document(analysis, tier)
    ok, errs = validate_document(doc)
    if not ok:
        print("VALIDATION FAILED:", file=sys.stderr)
        for e in errs:
            print(f"  - {e}", file=sys.stderr)
        return 1

    print(
        "VALIDATION OK: "
        f"plan_count={doc['summary']['plan_count']} "
        f"scored={doc['summary']['v3_scored_count']} "
        f"pending={doc['summary']['pending_plan_count']}"
    )

    if args.dry_run:
        return 0

    args.output.parent.mkdir(parents=True, exist_ok=True)
    text = json.dumps(doc, ensure_ascii=False, indent=2) + "\n"
    args.output.write_text(text, encoding="utf-8", newline="\n")
    print(f"Wrote {args.output}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())